package tunnel

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log/slog"
	"net"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"
	"time"

	"github.com/coder/websocket"
	"github.com/go-chi/chi/v5"
)

func TestIntegration_GetRequestRoundTrip(t *testing.T) {
	localServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != "GET" {
			t.Errorf("expected GET, got %s", r.Method)
		}
		if r.URL.Path != "/api/test" {
			t.Errorf("expected path /api/test, got %s", r.URL.Path)
		}
		if r.URL.Query().Get("page") != "2" {
			t.Errorf("expected page=2, got %s", r.URL.Query().Get("page"))
		}
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("X-Response-Id", "resp-123")
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(map[string]string{"status": "ok"})
	}))
	defer localServer.Close()

	localPort := localServer.Listener.Addr().(*net.TCPAddr).Port

	agentWS, serverWS := setupTunnelPair(t, localPort)
	defer agentWS.Close()
	defer serverWS.Close()

	resp, err := http.Get(serverWS.URL + "/t/test-slug/api/test?page=2")
	if err != nil {
		t.Fatalf("GET failed: %v", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		t.Errorf("expected 200, got %d", resp.StatusCode)
	}
	if ct := resp.Header.Get("Content-Type"); ct != "application/json" {
		t.Errorf("expected Content-Type application/json, got %q", ct)
	}
	if rid := resp.Header.Get("X-Response-Id"); rid != "resp-123" {
		t.Errorf("expected X-Response-Id resp-123, got %q", rid)
	}

	var body map[string]string
	json.NewDecoder(resp.Body).Decode(&body)
	if body["status"] != "ok" {
		t.Errorf("expected status 'ok', got %q", body["status"])
	}
}

func TestIntegration_PostJsonRoundTrip(t *testing.T) {
	var receivedBody map[string]any
	localServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != "POST" {
			t.Errorf("expected POST, got %s", r.Method)
		}
		if ct := r.Header.Get("Content-Type"); ct != "application/json" {
			t.Errorf("expected Content-Type application/json, got %s", ct)
		}
		bodyBytes, _ := io.ReadAll(r.Body)
		json.Unmarshal(bodyBytes, &receivedBody)
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusCreated)
		w.Write([]byte(`{"created":true}`))
	}))
	defer localServer.Close()

	localPort := localServer.Listener.Addr().(*net.TCPAddr).Port

	agentWS, serverWS := setupTunnelPair(t, localPort)
	defer agentWS.Close()
	defer serverWS.Close()

	jsonBody := `{"name":"test","value":42}`
	resp, err := http.Post(serverWS.URL+"/t/test-slug/api/create", "application/json", strings.NewReader(jsonBody))
	if err != nil {
		t.Fatalf("POST failed: %v", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusCreated {
		t.Errorf("expected 201, got %d", resp.StatusCode)
	}
	if receivedBody["name"] != "test" {
		t.Errorf("expected name='test', got %v", receivedBody["name"])
	}
	bodyBytes, _ := io.ReadAll(resp.Body)
	if string(bodyBytes) != `{"created":true}` {
		t.Errorf("expected body '{\"created\":true}', got %q", string(bodyBytes))
	}
}

func TestIntegration_PostFormRoundTrip(t *testing.T) {
	var receivedForm url.Values
	localServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != "POST" {
			t.Errorf("expected POST, got %s", r.Method)
		}
		if ct := r.Header.Get("Content-Type"); ct != "application/x-www-form-urlencoded" {
			t.Errorf("expected Content-Type form-encoded, got %s", ct)
		}
		r.ParseForm()
		receivedForm = r.PostForm
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("form received"))
	}))
	defer localServer.Close()

	localPort := localServer.Listener.Addr().(*net.TCPAddr).Port

	agentWS, serverWS := setupTunnelPair(t, localPort)
	defer agentWS.Close()
	defer serverWS.Close()

	formData := url.Values{"field1": {"value1"}, "field2": {"value2"}}
	resp, err := http.PostForm(serverWS.URL+"/t/test-slug/submit", formData)
	if err != nil {
		t.Fatalf("POST form failed: %v", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		t.Errorf("expected 200, got %d", resp.StatusCode)
	}
	if receivedForm.Get("field1") != "value1" {
		t.Errorf("expected field1=value1, got %q", receivedForm.Get("field1"))
	}
	if receivedForm.Get("field2") != "value2" {
		t.Errorf("expected field2=value2, got %q", receivedForm.Get("field2"))
	}
	bodyBytes, _ := io.ReadAll(resp.Body)
	if string(bodyBytes) != "form received" {
		t.Errorf("expected body 'form received', got %q", string(bodyBytes))
	}
}

func TestIntegration_ConnectionRefusedReturns502(t *testing.T) {
	port := freePort(t)

	agentWS, serverWS := setupTunnelPair(t, port)
	defer agentWS.Close()
	defer serverWS.Close()

	resp, err := http.Get(serverWS.URL + "/t/test-slug/anything")
	if err != nil {
		t.Fatalf("GET failed: %v", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusBadGateway {
		t.Errorf("expected 502, got %d", resp.StatusCode)
	}

	bodyBytes, _ := io.ReadAll(resp.Body)
	bodyStr := string(bodyBytes)
	if !strings.Contains(bodyStr, "connection refused") {
		t.Errorf("expected error to mention 'connection refused', got %q", bodyStr)
	}
}

func setupTunnelPair(t *testing.T, localPort int) (*httptest.Server, *httptest.Server) {
	t.Helper()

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

			resp := agentForward(ctx, localPort, req)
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
		t.Fatalf("dial agent: %v", err)
	}

	conn := NewConn("test-slug", serverWSConn, 5*time.Second)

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

	proxyHandler := &Handler{
		svc:          nil,
		registry:     NewRegistry(),
		apiKeySvc:    nil,
		logger:       slog.Default(),
		maxBodyBytes: 10 * 1024 * 1024,
	}
	proxyHandler.registry.Register("test-slug", conn)

	r := chi.NewRouter()
	r.HandleFunc("/t/{slug}/*", proxyHandler.Proxy)
	serverWS := httptest.NewServer(r)

	return agentWS, serverWS
}

func freePort(t *testing.T) int {
	t.Helper()
	l, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatalf("failed to get free port: %v", err)
	}
	port := l.Addr().(*net.TCPAddr).Port
	l.Close()
	return port
}

func agentForward(ctx context.Context, port int, req *FrameRequest) *FrameResponse {
	targetURL := fmt.Sprintf("http://localhost:%d%s", port, req.Path)

	var bodyReader io.Reader
	if len(req.Body) > 0 {
		bodyReader = bytes.NewReader(req.Body)
	}

	httpReq, err := http.NewRequest(req.Method, targetURL, bodyReader)
	if err != nil {
		return &FrameResponse{
			ID:         req.ID,
			StatusCode: http.StatusBadGateway,
			Headers:    map[string][]string{},
			Error:      fmt.Sprintf("failed to build request: %v", err),
		}
	}

	for key, values := range req.Headers {
		if isHopByHopHeader(key) {
			continue
		}
		for _, v := range values {
			httpReq.Header.Add(key, v)
		}
	}

	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(httpReq)
	if err != nil {
		if strings.Contains(err.Error(), "connection refused") {
			errMsg := fmt.Sprintf("connection refused on localhost:%d", port)
			return &FrameResponse{
				ID:         req.ID,
				StatusCode: http.StatusBadGateway,
				Headers:    map[string][]string{"Content-Type": {"text/plain"}},
				Body:       []byte(errMsg),
				Error:      errMsg,
			}
		}
		errMsg := fmt.Sprintf("upstream request failed: %v", err)
		return &FrameResponse{
			ID:         req.ID,
			StatusCode: http.StatusBadGateway,
			Headers:    map[string][]string{"Content-Type": {"text/plain"}},
			Body:       []byte(errMsg),
			Error:      errMsg,
		}
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return &FrameResponse{
			ID:         req.ID,
			StatusCode: http.StatusBadGateway,
			Headers:    map[string][]string{},
			Error:      fmt.Sprintf("failed to read response body: %v", err),
		}
	}

	headers := make(map[string][]string)
	for key, values := range resp.Header {
		if isHopByHopHeader(key) {
			continue
		}
		headers[key] = values
	}

	return &FrameResponse{
		ID:         req.ID,
		StatusCode: resp.StatusCode,
		Headers:    headers,
		Body:       body,
	}
}
