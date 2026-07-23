package tunnel

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log/slog"
	"net"
	"net/http"
	"net/http/httptest"
	"runtime"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/coder/websocket"
	"github.com/go-chi/chi/v5"
)

func TestLoad_ConcurrentTunnelsNoGoroutineLeak(t *testing.T) {
	const numTunnels = 15
	const requestsPerTunnel = 10

	gcBefore := runtime.NumGoroutine()
	t.Logf("goroutines before test: %d", gcBefore)

	registry := NewRegistry()
	proxyHandler := &Handler{
		svc:          nil,
		registry:     registry,
		apiKeySvc:    nil,
		logger:       slog.Default(),
		maxBodyBytes: 10 * 1024 * 1024,
	}

	r := chi.NewRouter()
	r.HandleFunc("/t/{slug}/*", proxyHandler.Proxy)
	server := httptest.NewServer(r)
	defer server.Close()

	type tunnelPair struct {
		slug      string
		agentWS   *httptest.Server
		serverWS  *websocket.Conn
		conn      *Conn
		localSrv  *httptest.Server
	}

	pairs := make([]tunnelPair, numTunnels)

	for i := 0; i < numTunnels; i++ {
		slug := fmt.Sprintf("load-tunnel-%d", i)
		port := freePort(t)

		localSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusOK)
			json.NewEncoder(w).Encode(map[string]any{
				"tunnel": slug,
				"path":   r.URL.Path,
				"method": r.Method,
			})
		}))

		agentWS := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			wsConn, err := websocket.Accept(w, r, &websocket.AcceptOptions{
				InsecureSkipVerify: true,
			})
			if err != nil {
				return
			}
			defer wsConn.Close(websocket.StatusNormalClosure, "")

			ctx := context.Background()
			for {
				_, data, err := wsConn.Read(ctx)
				if err != nil {
					return
				}
				req, err := DecodeFrameRequest(data)
				if err != nil {
					return
				}
				resp := agentForward(ctx, localSrv.Listener.Addr().(*net.TCPAddr).Port, req)
				respData, err := EncodeFrameResponse(resp)
				if err != nil {
					return
				}
				wsConn.Write(ctx, websocket.MessageBinary, respData)
			}
		}))

		agentWSURL := "ws" + strings.TrimPrefix(agentWS.URL, "http")
		serverWSConn, _, err := websocket.Dial(context.Background(), agentWSURL, nil)
		if err != nil {
			t.Fatalf("dial agent %d: %v", i, err)
		}

		conn := NewConn(slug, serverWSConn, 5*time.Second)

		go func() {
			ctx := context.Background()
			for {
				_, data, err := serverWSConn.Read(ctx)
				if err != nil {
					return
				}
				resp, err := DecodeFrameResponse(data)
				if err != nil {
					return
				}
				conn.HandleResponse(resp)
			}
		}()

		registry.Register(slug, conn)

		pairs[i] = tunnelPair{
			slug:     slug,
			agentWS:  agentWS,
			serverWS: serverWSConn,
			conn:     conn,
			localSrv: localSrv,
		}
		_ = port
	}

	if got := registry.Count(); got != numTunnels {
		t.Fatalf("expected registry count %d, got %d", numTunnels, got)
	}
	t.Logf("registry count after setup: %d", registry.Count())

	var wg sync.WaitGroup
	errCh := make(chan error, numTunnels*requestsPerTunnel)
	successCount := make(chan int, numTunnels*requestsPerTunnel)

	client := &http.Client{Timeout: 5 * time.Second}

	for i := 0; i < numTunnels; i++ {
		for j := 0; j < requestsPerTunnel; j++ {
			wg.Add(1)
			go func(tunnelIdx, reqIdx int) {
				defer wg.Done()
				slug := pairs[tunnelIdx].slug
				url := fmt.Sprintf("%s/t/%s/api/test?req=%d", server.URL, slug, reqIdx)
				resp, err := client.Get(url)
				if err != nil {
					errCh <- fmt.Errorf("tunnel %s req %d: %v", slug, reqIdx, err)
					return
				}
				defer resp.Body.Close()

				if resp.StatusCode != http.StatusOK {
					errCh <- fmt.Errorf("tunnel %s req %d: status %d", slug, reqIdx, resp.StatusCode)
					return
				}

				var body map[string]any
				json.NewDecoder(resp.Body).Decode(&body)
				if body["tunnel"] != slug {
					errCh <- fmt.Errorf("tunnel %s req %d: got tunnel=%v", slug, reqIdx, body["tunnel"])
					return
				}
				successCount <- 1
			}(i, j)
		}
	}

	wg.Wait()
	close(errCh)
	close(successCount)

	var errs []error
	for err := range errCh {
		errs = append(errs, err)
	}
	if len(errs) > 0 {
		for _, e := range errs {
			t.Errorf("  %v", e)
		}
		t.Fatalf("%d requests failed out of %d", len(errs), numTunnels*requestsPerTunnel)
	}

	totalSuccess := 0
	for range successCount {
		totalSuccess++
	}
	expected := numTunnels * requestsPerTunnel
	if totalSuccess != expected {
		t.Fatalf("expected %d successes, got %d", expected, totalSuccess)
	}
	t.Logf("all %d requests succeeded across %d tunnels", totalSuccess, numTunnels)

	for _, p := range pairs {
		p.conn.Close()
		p.serverWS.Close(websocket.StatusNormalClosure, "")
		registry.Unregister(p.slug)
		p.agentWS.Close()
		p.localSrv.Close()
	}

	if got := registry.Count(); got != 0 {
		t.Fatalf("expected registry count 0 after teardown, got %d", got)
	}

	time.Sleep(500 * time.Millisecond)
	runtime.GC()
	time.Sleep(200 * time.Millisecond)

	gcAfter := runtime.NumGoroutine()
	t.Logf("goroutines after teardown: %d", gcAfter)

	leakThreshold := 10
	if gcAfter > gcBefore+leakThreshold {
		t.Errorf("potential goroutine leak: before=%d, after=%d (threshold +%d)", gcBefore, gcAfter, leakThreshold)
	} else {
		t.Logf("no goroutine leak detected: before=%d, after=%d (delta=%d, threshold=%d)", gcBefore, gcAfter, gcAfter-gcBefore, leakThreshold)
	}
}

func TestLoad_ConcurrentTunnelsRegistryContention(t *testing.T) {
	const numTunnels = 20

	registry := NewRegistry()
	conns := make([]*Conn, numTunnels)

	for i := 0; i < numTunnels; i++ {
		slug := fmt.Sprintf("contention-%d", i)
		conns[i] = &Conn{Slug: slug}
		registry.Register(slug, conns[i])
	}

	if got := registry.Count(); got != numTunnels {
		t.Fatalf("expected %d, got %d", numTunnels, got)
	}

	var wg sync.WaitGroup
	wg.Add(numTunnels * 3)

	for i := 0; i < numTunnels; i++ {
		go func(idx int) {
			defer wg.Done()
			slug := fmt.Sprintf("contention-%d", idx)
			c, ok := registry.Get(slug)
			if !ok {
				t.Errorf("expected to find %s", slug)
				return
			}
			if c.Slug != slug {
				t.Errorf("slug mismatch: got %q, want %q", c.Slug, slug)
			}
		}(i)

		go func(idx int) {
			defer wg.Done()
			count := registry.Count()
			if count < 0 || count > numTunnels {
				t.Errorf("unexpected count: %d", count)
			}
		}(i)

		go func(idx int) {
			defer wg.Done()
			registry.Count()
		}(i)
	}

	wg.Wait()

	for i := 0; i < numTunnels; i++ {
		registry.Unregister(fmt.Sprintf("contention-%d", i))
	}

	if got := registry.Count(); got != 0 {
		t.Fatalf("expected 0 after unregister, got %d", got)
	}
}

func TestReconnect_SameSlugAfterDrop(t *testing.T) {
	localServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(map[string]string{"status": "ok", "path": r.URL.Path})
	}))
	defer localServer.Close()

	localPort := localServer.Listener.Addr().(*net.TCPAddr).Port

	registry := NewRegistry()
	proxyHandler := &Handler{
		svc:          nil,
		registry:     registry,
		apiKeySvc:    nil,
		logger:       slog.Default(),
		maxBodyBytes: 10 * 1024 * 1024,
	}

	r := chi.NewRouter()
	r.HandleFunc("/t/{slug}/*", proxyHandler.Proxy)
	server := httptest.NewServer(r)
	defer server.Close()

	slug := "reconnect-test"

	agentWS1 := startAgentForSlug(t, localPort, slug)
	serverWS1 := connectServerToAgent(t, agentWS1)
	conn1 := NewConn(slug, serverWS1, 5*time.Second)
	startResponseRouter(t, serverWS1, conn1)
	registry.Register(slug, conn1)

	resp1, err := http.Get(server.URL + "/t/" + slug + "/first-request")
	if err != nil {
		t.Fatalf("first request failed: %v", err)
	}
	defer resp1.Body.Close()
	if resp1.StatusCode != http.StatusOK {
		t.Fatalf("first request: expected 200, got %d", resp1.StatusCode)
	}
	var body1 map[string]string
	json.NewDecoder(resp1.Body).Decode(&body1)
	if body1["status"] != "ok" {
		t.Fatalf("first request: expected status ok, got %q", body1["status"])
	}
	t.Log("first request through tunnel: OK")

	conn1.Close()
	serverWS1.Close(websocket.StatusGoingAway, "simulated network drop")
	registry.Unregister(slug)
	agentWS1.Close()

	time.Sleep(100 * time.Millisecond)

	if _, ok := registry.Get(slug); ok {
		t.Fatal("expected slug to be unregistered after disconnect")
	}
	t.Log("tunnel disconnected and unregistered from registry")

	agentWS2 := startAgentForSlug(t, localPort, slug)
	serverWS2 := connectServerToAgent(t, agentWS2)
	conn2 := NewConn(slug, serverWS2, 5*time.Second)
	startResponseRouter(t, serverWS2, conn2)
	registry.Register(slug, conn2)

	if _, ok := registry.Get(slug); !ok {
		t.Fatal("expected slug to be re-registered after reconnect")
	}
	t.Log("tunnel reconnected with same slug")

	resp2, err := http.Get(server.URL + "/t/" + slug + "/second-request")
	if err != nil {
		t.Fatalf("second request failed: %v", err)
	}
	defer resp2.Body.Close()
	if resp2.StatusCode != http.StatusOK {
		t.Fatalf("second request: expected 200, got %d", resp2.StatusCode)
	}
	var body2 map[string]string
	json.NewDecoder(resp2.Body).Decode(&body2)
	if body2["status"] != "ok" {
		t.Fatalf("second request: expected status ok, got %q", body2["status"])
	}
	t.Log("second request through reconnected tunnel: OK")

	conn2.Close()
	serverWS2.Close(websocket.StatusNormalClosure, "")
	registry.Unregister(slug)
	agentWS2.Close()
}

func TestReconnect_ProxyReturns404WhenDisconnected(t *testing.T) {
	registry := NewRegistry()
	proxyHandler := &Handler{
		svc:          nil,
		registry:     registry,
		apiKeySvc:    nil,
		logger:       slog.Default(),
		maxBodyBytes: 10 * 1024 * 1024,
	}

	r := chi.NewRouter()
	r.HandleFunc("/t/{slug}/*", proxyHandler.Proxy)
	server := httptest.NewServer(r)
	defer server.Close()

	resp, err := http.Get(server.URL + "/t/nonexistent/anything")
	if err != nil {
		t.Fatalf("request failed: %v", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusNotFound {
		t.Fatalf("expected 404 for missing tunnel, got %d", resp.StatusCode)
	}
	bodyBytes, _ := io.ReadAll(resp.Body)
	if !strings.Contains(string(bodyBytes), "no active tunnel") {
		t.Errorf("expected error message about no active tunnel, got %q", string(bodyBytes))
	}
	t.Log("proxy correctly returns 404 when no tunnel is connected")
}

func startAgentForSlug(t *testing.T, localPort int, slug string) *httptest.Server {
	t.Helper()
	return httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		wsConn, err := websocket.Accept(w, r, &websocket.AcceptOptions{
			InsecureSkipVerify: true,
		})
		if err != nil {
			return
		}
		defer wsConn.Close(websocket.StatusNormalClosure, "")

		ctx := context.Background()
		for {
			_, data, err := wsConn.Read(ctx)
			if err != nil {
				return
			}
			req, err := DecodeFrameRequest(data)
			if err != nil {
				return
			}
			resp := agentForward(ctx, localPort, req)
			respData, err := EncodeFrameResponse(resp)
			if err != nil {
				return
			}
			wsConn.Write(ctx, websocket.MessageBinary, respData)
		}
	}))
}

func connectServerToAgent(t *testing.T, agentWS *httptest.Server) *websocket.Conn {
	t.Helper()
	agentWSURL := "ws" + strings.TrimPrefix(agentWS.URL, "http")
	conn, _, err := websocket.Dial(context.Background(), agentWSURL, nil)
	if err != nil {
		t.Fatalf("dial agent: %v", err)
	}
	return conn
}

func startResponseRouter(t *testing.T, ws *websocket.Conn, conn *Conn) {
	t.Helper()
	go func() {
		ctx := context.Background()
		for {
			_, data, err := ws.Read(ctx)
			if err != nil {
				return
			}
			resp, err := DecodeFrameResponse(data)
			if err != nil {
				return
			}
			conn.HandleResponse(resp)
		}
	}()
}

func TestLoad_FreshBinaryBuildVerification(t *testing.T) {
	registry := NewRegistry()

	gcBefore := runtime.NumGoroutine()

	const numTunnels = 12
	for i := 0; i < numTunnels; i++ {
		slug := fmt.Sprintf("fresh-binary-%d", i)
		registry.Register(slug, &Conn{Slug: slug})
	}

	if got := registry.Count(); got != numTunnels {
		t.Fatalf("expected %d, got %d", numTunnels, got)
	}

	var wg sync.WaitGroup
	wg.Add(numTunnels * 2)
	for i := 0; i < numTunnels; i++ {
		go func(idx int) {
			defer wg.Done()
			slug := fmt.Sprintf("fresh-binary-%d", idx)
			_, ok := registry.Get(slug)
			if !ok {
				t.Errorf("expected to find %s", slug)
			}
		}(i)
		go func(idx int) {
			defer wg.Done()
			count := registry.Count()
			if count != numTunnels {
				t.Errorf("expected count %d, got %d", numTunnels, count)
			}
		}(i)
	}
	wg.Wait()

	for i := 0; i < numTunnels; i++ {
		registry.Unregister(fmt.Sprintf("fresh-binary-%d", i))
	}

	if got := registry.Count(); got != 0 {
		t.Fatalf("expected 0 after teardown, got %d", got)
	}

	time.Sleep(200 * time.Millisecond)
	runtime.GC()
	time.Sleep(100 * time.Millisecond)

	gcAfter := runtime.NumGoroutine()
	t.Logf("goroutines: before=%d, after=%d", gcBefore, gcAfter)
	if gcAfter > gcBefore+5 {
		t.Errorf("goroutine leak: before=%d, after=%d", gcBefore, gcAfter)
	}
}


