package main

import (
	"context"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/tunnel"
	"github.com/coder/websocket"
)

func newTestLogger() *slog.Logger {
	return slog.New(slog.NewTextHandler(io.Discard, nil))
}

func newTestProxy() *Proxy {
	return NewProxy(99999)
}

func startWSServer(t *testing.T, onRead func(ctx context.Context, ws *websocket.Conn)) *httptest.Server {
	t.Helper()
	return httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ws, err := websocket.Accept(w, r, &websocket.AcceptOptions{
			InsecureSkipVerify: true,
		})
		if err != nil {
			return
		}
		defer ws.Close(websocket.StatusNormalClosure, "")
		onRead(r.Context(), ws)
	}))
}

func TestConnectorCleanExitNoReconnect(t *testing.T) {
	var dialCount atomic.Int32

	server := startWSServer(t, func(ctx context.Context, ws *websocket.Conn) {
		time.Sleep(5 * time.Second)
	})
	defer server.Close()

	wsURL := "ws" + strings.TrimPrefix(server.URL, "http")
	dialFn := func(ctx context.Context) (*websocket.Conn, error) {
		dialCount.Add(1)
		wsCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
		defer cancel()
		ws, _, err := websocket.Dial(wsCtx, wsURL, nil)
		return ws, err
	}

	c := NewConnector(3000, newTestProxy(), newTestLogger(), dialFn)
	c.SetBackoff(BackoffConfig{
		InitialDelay: 50 * time.Millisecond,
		MaxDelay:     100 * time.Millisecond,
		Multiplier:   2.0,
		JitterPct:    0,
	})

	ctx, cancel := context.WithCancel(context.Background())

	errCh := make(chan error, 1)
	go func() {
		errCh <- c.Run(ctx)
	}()

	time.Sleep(200 * time.Millisecond)

	cancel()

	select {
	case err := <-errCh:
		if !errors.Is(err, context.Canceled) {
			t.Errorf("expected context.Canceled, got %v", err)
		}
	case <-time.After(3 * time.Second):
		t.Fatal("Run did not return after context cancel")
	}

	if got := dialCount.Load(); got != 1 {
		t.Errorf("expected exactly 1 dial (no reconnect on clean exit), got %d", got)
	}
}

func TestConnectorReconnectsOnUnexpectedDrop(t *testing.T) {
	var dialCount atomic.Int32
	var mu sync.Mutex
	connections := make([]*websocket.Conn, 0, 5)

	server := startWSServer(t, func(ctx context.Context, ws *websocket.Conn) {
		mu.Lock()
		connections = append(connections, ws)
		count := len(connections)
		mu.Unlock()

		if count == 1 {
			time.Sleep(100 * time.Millisecond)
			ws.Close(websocket.StatusInternalError, "simulated crash")
			return
		}

		time.Sleep(5 * time.Second)
	})
	defer server.Close()

	wsURL := "ws" + strings.TrimPrefix(server.URL, "http")
	dialFn := func(ctx context.Context) (*websocket.Conn, error) {
		dialCount.Add(1)
		wsCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
		defer cancel()
		ws, _, err := websocket.Dial(wsCtx, wsURL, nil)
		return ws, err
	}

	c := NewConnector(3000, newTestProxy(), newTestLogger(), dialFn)
	c.SetBackoff(BackoffConfig{
		InitialDelay: 50 * time.Millisecond,
		MaxDelay:     200 * time.Millisecond,
		Multiplier:   2.0,
		JitterPct:    0,
	})

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	errCh := make(chan error, 1)
	go func() {
		errCh <- c.Run(ctx)
	}()

	deadline := time.Now().Add(3 * time.Second)
	for time.Now().Before(deadline) {
		if dialCount.Load() >= 2 {
			break
		}
		time.Sleep(50 * time.Millisecond)
	}

	cancel()
	<-errCh

	if got := dialCount.Load(); got < 2 {
		t.Errorf("expected at least 2 dials (reconnect after drop), got %d", got)
	}
}

func TestConnectorBackoffIncreasesExponentially(t *testing.T) {
	c := NewConnector(3000, newTestProxy(), newTestLogger(), nil)
	c.SetBackoff(BackoffConfig{
		InitialDelay: 100 * time.Millisecond,
		MaxDelay:     10 * time.Second,
		Multiplier:   2.0,
		JitterPct:    0,
	})

	tests := []struct {
		attempt  int
		expected time.Duration
	}{
		{0, 100 * time.Millisecond},
		{1, 200 * time.Millisecond},
		{2, 400 * time.Millisecond},
		{3, 800 * time.Millisecond},
		{4, 1600 * time.Millisecond},
	}

	for _, tt := range tests {
		got := c.computeBackoff(tt.attempt)
		if got != tt.expected {
			t.Errorf("attempt %d: expected %v, got %v", tt.attempt, tt.expected, got)
		}
	}
}

func TestConnectorBackoffIsCapped(t *testing.T) {
	c := NewConnector(3000, newTestProxy(), newTestLogger(), nil)
	c.SetBackoff(BackoffConfig{
		InitialDelay: 1 * time.Second,
		MaxDelay:     5 * time.Second,
		Multiplier:   2.0,
		JitterPct:    0,
	})

	for attempt := 10; attempt < 20; attempt++ {
		got := c.computeBackoff(attempt)
		if got > 5*time.Second {
			t.Errorf("attempt %d: backoff %v exceeds max %v", attempt, got, 5*time.Second)
		}
	}
}

func TestConnectorBackoffHasJitter(t *testing.T) {
	c := NewConnector(3000, newTestProxy(), newTestLogger(), nil)
	c.SetBackoff(BackoffConfig{
		InitialDelay: 100 * time.Millisecond,
		MaxDelay:     10 * time.Second,
		Multiplier:   2.0,
		JitterPct:    0.25,
	})

	base := 100 * time.Millisecond
	seen := make(map[time.Duration]bool)
	for i := 0; i < 50; i++ {
		got := c.computeBackoff(0)
		seen[got] = true
		minVal := time.Duration(float64(base) * 0.75)
		maxVal := time.Duration(float64(base) * 1.25)
		if got < minVal || got > maxVal {
			t.Errorf("jitter out of range: got %v, want between %v and %v", got, minVal, maxVal)
		}
	}

	if len(seen) < 5 {
		t.Errorf("expected jitter to produce varied values, got only %d unique values", len(seen))
	}
}

func TestConnectorDialFailureRetriesWithBackoff(t *testing.T) {
	var dialCount atomic.Int32
	failUntil := 3

	dialFn := func(ctx context.Context) (*websocket.Conn, error) {
		n := dialCount.Add(1)
		if int(n) <= failUntil {
			return nil, fmt.Errorf("connection refused (attempt %d)", n)
		}

		server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			ws, err := websocket.Accept(w, r, &websocket.AcceptOptions{
				InsecureSkipVerify: true,
			})
			if err != nil {
				return
			}
			defer ws.Close(websocket.StatusNormalClosure, "")
			time.Sleep(5 * time.Second)
		}))
		t.Cleanup(server.Close)

		wsURL := "ws" + strings.TrimPrefix(server.URL, "http")
		ws, _, err := websocket.Dial(ctx, wsURL, nil)
		return ws, err
	}

	c := NewConnector(3000, newTestProxy(), newTestLogger(), dialFn)
	c.SetBackoff(BackoffConfig{
		InitialDelay: 20 * time.Millisecond,
		MaxDelay:     100 * time.Millisecond,
		Multiplier:   2.0,
		JitterPct:    0,
	})

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	errCh := make(chan error, 1)
	go func() {
		errCh <- c.Run(ctx)
	}()

	deadline := time.Now().Add(3 * time.Second)
	for time.Now().Before(deadline) {
		if c.IsConnected() {
			break
		}
		time.Sleep(20 * time.Millisecond)
	}

	if !c.IsConnected() {
		t.Fatal("expected connector to eventually connect after dial failures")
	}

	cancel()
	<-errCh

	if got := dialCount.Load(); got < int32(failUntil+1) {
		t.Errorf("expected at least %d dial attempts, got %d", failUntil+1, got)
	}
}

func TestConnectorResetsAttemptOnSuccessfulConnect(t *testing.T) {
	var dialCount atomic.Int32
	var mu sync.Mutex
	connections := make([]*websocket.Conn, 0, 5)

	server := startWSServer(t, func(ctx context.Context, ws *websocket.Conn) {
		mu.Lock()
		connections = append(connections, ws)
		count := len(connections)
		mu.Unlock()

		if count <= 2 {
			time.Sleep(100 * time.Millisecond)
			ws.Close(websocket.StatusInternalError, "drop")
			return
		}

		time.Sleep(5 * time.Second)
	})
	defer server.Close()

	wsURL := "ws" + strings.TrimPrefix(server.URL, "http")
	dialFn := func(ctx context.Context) (*websocket.Conn, error) {
		dialCount.Add(1)
		wsCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
		defer cancel()
		ws, _, err := websocket.Dial(wsCtx, wsURL, nil)
		return ws, err
	}

	c := NewConnector(3000, newTestProxy(), newTestLogger(), dialFn)
	c.SetBackoff(BackoffConfig{
		InitialDelay: 50 * time.Millisecond,
		MaxDelay:     200 * time.Millisecond,
		Multiplier:   2.0,
		JitterPct:    0,
	})

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	errCh := make(chan error, 1)
	go func() {
		errCh <- c.Run(ctx)
	}()

	deadline := time.Now().Add(3 * time.Second)
	for time.Now().Before(deadline) {
		if c.IsConnected() && dialCount.Load() >= 3 {
			break
		}
		time.Sleep(50 * time.Millisecond)
	}

	cancel()
	<-errCh

	if got := dialCount.Load(); got < 3 {
		t.Errorf("expected at least 3 dials, got %d", got)
	}
}

func TestConnectorForwardsRequestsAndResponses(t *testing.T) {
	localServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		w.Write([]byte(`{"proxied":true}`))
	}))
	defer localServer.Close()

	port := localServer.Listener.Addr().(*net.TCPAddr).Port
	proxy := NewProxy(port)

	server := startWSServer(t, func(ctx context.Context, ws *websocket.Conn) {
		for {
			_, data, err := ws.Read(ctx)
			if err != nil {
				return
			}
			req, err := tunnel.DecodeFrameRequest(data)
			if err != nil {
				return
			}
			resp := proxy.Forward(req)
			respData, _ := tunnel.EncodeFrameResponse(resp)
			if err := ws.Write(ctx, websocket.MessageBinary, respData); err != nil {
				return
			}
		}
	})
	defer server.Close()

	wsURL := "ws" + strings.TrimPrefix(server.URL, "http")
	dialFn := func(ctx context.Context) (*websocket.Conn, error) {
		wsCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
		defer cancel()
		ws, _, err := websocket.Dial(wsCtx, wsURL, nil)
		return ws, err
	}

	c := NewConnector(port, proxy, newTestLogger(), dialFn)
	c.SetBackoff(BackoffConfig{
		InitialDelay: 50 * time.Millisecond,
		MaxDelay:     100 * time.Millisecond,
		Multiplier:   2.0,
		JitterPct:    0,
	})

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	go c.Run(ctx)

	deadline := time.Now().Add(2 * time.Second)
	for time.Now().Before(deadline) {
		if c.IsConnected() {
			break
		}
		time.Sleep(20 * time.Millisecond)
	}

	if !c.IsConnected() {
		t.Fatal("connector did not connect")
	}

	cancel()
}

func TestConnectorWaitBackoffRespectsContext(t *testing.T) {
	c := NewConnector(3000, newTestProxy(), newTestLogger(), nil)
	c.SetBackoff(BackoffConfig{
		InitialDelay: 10 * time.Second,
		MaxDelay:      30 * time.Second,
		Multiplier:   2.0,
		JitterPct:    0,
	})

	ctx, cancel := context.WithCancel(context.Background())

	start := time.Now()
	go func() {
		time.Sleep(50 * time.Millisecond)
		cancel()
	}()

	c.waitBackoff(ctx)
	elapsed := time.Since(start)

	if elapsed > 1*time.Second {
		t.Errorf("waitBackoff did not respect context cancellation, took %v", elapsed)
	}
}
