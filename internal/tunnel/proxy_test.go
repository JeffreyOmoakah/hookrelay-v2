package tunnel

import (
	"bytes"
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/coder/websocket"
	"github.com/go-chi/chi/v5"
)

type mockAgent struct {
	server   *httptest.Server
	conn     *Conn
	registry *Registry
	slug     string
	wsConn   *websocket.Conn
}

func setupMockAgent(t *testing.T, slug string, responder func(*FrameRequest) *FrameResponse) *mockAgent {
	t.Helper()

	agent := &mockAgent{slug: slug, registry: NewRegistry()}

	agent.server = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		wsConn, err := websocket.Accept(w, r, &websocket.AcceptOptions{
			InsecureSkipVerify: true,
		})
		if err != nil {
			return
		}
		defer wsConn.Close(websocket.StatusNormalClosure, "")

		readCtx := context.Background()
		for {
			_, data, err := wsConn.Read(readCtx)
			if err != nil {
				return
			}
			req, err := DecodeFrameRequest(data)
			if err != nil {
				return
			}
			resp := responder(req)
			if resp == nil {
				continue
			}
			respData, err := EncodeFrameResponse(resp)
			if err != nil {
				return
			}
			if err := wsConn.Write(readCtx, websocket.MessageBinary, respData); err != nil {
				return
			}
		}
	}))

	wsURL := "ws" + strings.TrimPrefix(agent.server.URL, "http")
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	wsConn, _, err := websocket.Dial(ctx, wsURL, nil)
	if err != nil {
		t.Fatalf("dial: %v", err)
	}
	agent.wsConn = wsConn

	c := NewConn(slug, wsConn, 5*time.Second)
	agent.conn = c
	agent.registry.Register(slug, c)

	go func() {
		readCtx := context.Background()
		for {
			_, data, err := wsConn.Read(readCtx)
			if err != nil {
				return
			}
			resp, err := DecodeFrameResponse(data)
			if err != nil {
				return
			}
			c.HandleResponse(resp)
		}
	}()

	time.Sleep(50 * time.Millisecond)
	return agent
}

func (a *mockAgent) cleanup() {
	if a.wsConn != nil {
		a.wsConn.Close(websocket.StatusNormalClosure, "")
	}
	if a.server != nil {
		a.server.Close()
	}
}

func newProxyRequest(slug, path, method string, body []byte, headers map[string]string) *http.Request {
	var bodyReader *bytes.Reader
	if body != nil {
		bodyReader = bytes.NewReader(body)
	} else {
		bodyReader = bytes.NewReader(nil)
	}

	req := httptest.NewRequest(method, "http://localhost/t/"+slug+path, bodyReader)
	for k, v := range headers {
		req.Header.Set(k, v)
	}

	rctx := chi.NewRouteContext()
	rctx.URLParams.Add("slug", slug)

	trimmedPath := path
	if strings.HasPrefix(trimmedPath, "/") {
		trimmedPath = trimmedPath[1:]
	}
	if idx := strings.Index(trimmedPath, "?"); idx >= 0 {
		trimmedPath = trimmedPath[:idx]
	}
	rctx.URLParams.Add("*", trimmedPath)

	return req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, rctx))
}

func TestProxyHandler_Success(t *testing.T) {
	agent := setupMockAgent(t, "test-slug", func(req *FrameRequest) *FrameResponse {
		return &FrameResponse{
			ID:         req.ID,
			StatusCode: 200,
			Headers: map[string][]string{
				"Content-Type": {"application/json"},
				"X-Custom":     {"response-value"},
			},
			Body: []byte(`{"status":"ok"}`),
		}
	})
	defer agent.cleanup()

	svc := &mockTunnelService{}
	logger := newTestLogger()
	h := NewHandler(svc, agent.registry, nil, logger)

	req := newProxyRequest("test-slug", "/api/v1/users?page=1", "GET", nil, map[string]string{
		"Content-Type":    "application/json",
		"X-Request-Header": "test",
	})
	w := httptest.NewRecorder()

	h.Proxy(w, req)

	if w.Code != http.StatusOK {
		t.Errorf("expected status 200, got %d", w.Code)
	}
	if w.Header().Get("Content-Type") != "application/json" {
		t.Errorf("expected Content-Type application/json, got %q", w.Header().Get("Content-Type"))
	}
	if w.Header().Get("X-Custom") != "response-value" {
		t.Errorf("expected X-Custom response-value, got %q", w.Header().Get("X-Custom"))
	}
	if w.Body.String() != `{"status":"ok"}` {
		t.Errorf("expected body %q, got %q", `{"status":"ok"}`, w.Body.String())
	}
}

func TestProxyHandler_PostWithJSONBody(t *testing.T) {
	var receivedReq *FrameRequest
	agent := setupMockAgent(t, "json-slug", func(req *FrameRequest) *FrameResponse {
		receivedReq = req
		return &FrameResponse{
			ID:         req.ID,
			StatusCode: 201,
			Headers: map[string][]string{
				"Content-Type": {"application/json"},
			},
			Body: []byte(`{"id":"123"}`),
		}
	})
	defer agent.cleanup()

	svc := &mockTunnelService{}
	logger := newTestLogger()
	h := NewHandler(svc, agent.registry, nil, logger)

	jsonBody := `{"name":"test","email":"test@example.com"}`
	req := newProxyRequest("json-slug", "/api/v1/users", "POST", []byte(jsonBody), map[string]string{
		"Content-Type": "application/json",
	})
	w := httptest.NewRecorder()

	h.Proxy(w, req)

	if w.Code != http.StatusCreated {
		t.Errorf("expected status 201, got %d", w.Code)
	}
	if w.Body.String() != `{"id":"123"}` {
		t.Errorf("expected body %q, got %q", `{"id":"123"}`, w.Body.String())
	}

	time.Sleep(100 * time.Millisecond)
	if receivedReq == nil {
		t.Fatal("agent did not receive request")
	}
	if receivedReq.Method != "POST" {
		t.Errorf("expected method POST, got %q", receivedReq.Method)
	}
	if !bytes.Equal(receivedReq.Body, []byte(jsonBody)) {
		t.Errorf("expected body %q, got %q", jsonBody, string(receivedReq.Body))
	}
	if receivedReq.Path != "/api/v1/users" {
		t.Errorf("expected path /api/v1/users, got %q", receivedReq.Path)
	}
}

func TestProxyHandler_PostWithFormBody(t *testing.T) {
	var receivedReq *FrameRequest
	agent := setupMockAgent(t, "form-slug", func(req *FrameRequest) *FrameResponse {
		receivedReq = req
		return &FrameResponse{
			ID:         req.ID,
			StatusCode: 200,
			Headers:    map[string][]string{"Content-Type": {"text/html"}},
			Body:       []byte("OK"),
		}
	})
	defer agent.cleanup()

	svc := &mockTunnelService{}
	logger := newTestLogger()
	h := NewHandler(svc, agent.registry, nil, logger)

	formBody := "field1=value1&field2=value2"
	req := newProxyRequest("form-slug", "/submit", "POST", []byte(formBody), map[string]string{
		"Content-Type": "application/x-www-form-urlencoded",
	})
	w := httptest.NewRecorder()

	h.Proxy(w, req)

	if w.Code != http.StatusOK {
		t.Errorf("expected status 200, got %d", w.Code)
	}

	time.Sleep(100 * time.Millisecond)
	if receivedReq == nil {
		t.Fatal("agent did not receive request")
	}
	if !bytes.Equal(receivedReq.Body, []byte(formBody)) {
		t.Errorf("expected body %q, got %q", formBody, string(receivedReq.Body))
	}
}

func TestProxyHandler_NoActiveConnection(t *testing.T) {
	registry := NewRegistry()
	svc := &mockTunnelService{}
	logger := newTestLogger()
	h := NewHandler(svc, registry, nil, logger)

	req := newProxyRequest("nonexistent-slug", "/test", "GET", nil, nil)
	w := httptest.NewRecorder()

	h.Proxy(w, req)

	if w.Code != http.StatusNotFound {
		t.Errorf("expected status 404, got %d", w.Code)
	}
}

func TestProxyHandler_BodyTooLarge(t *testing.T) {
	agent := setupMockAgent(t, "large-slug", func(req *FrameRequest) *FrameResponse {
		t.Error("agent should not receive request when body is too large")
		return nil
	})
	defer agent.cleanup()

	svc := &mockTunnelService{}
	logger := newTestLogger()
	h := NewHandler(svc, agent.registry, nil, logger)
	h.SetMaxBodyBytes(100)

	largeBody := bytes.Repeat([]byte("x"), 200)
	req := newProxyRequest("large-slug", "/upload", "POST", largeBody, map[string]string{
		"Content-Type": "application/octet-stream",
	})
	w := httptest.NewRecorder()

	h.Proxy(w, req)

	if w.Code != http.StatusRequestEntityTooLarge {
		t.Errorf("expected status 413, got %d", w.Code)
	}
}

func TestProxyHandler_HopByHopHeadersStrippedFromRequest(t *testing.T) {
	var receivedReq *FrameRequest
	agent := setupMockAgent(t, "hop-slug", func(req *FrameRequest) *FrameResponse {
		receivedReq = req
		return &FrameResponse{
			ID:         req.ID,
			StatusCode: 200,
			Headers:    map[string][]string{},
			Body:       []byte("ok"),
		}
	})
	defer agent.cleanup()

	svc := &mockTunnelService{}
	logger := newTestLogger()
	h := NewHandler(svc, agent.registry, nil, logger)

	req := newProxyRequest("hop-slug", "/test", "GET", nil, map[string]string{
		"Content-Type":      "application/json",
		"Connection":        "keep-alive",
		"Keep-Alive":        "timeout=5",
		"Transfer-Encoding": "chunked",
		"Upgrade":           "websocket",
		"X-Custom":          "should-pass",
	})
	w := httptest.NewRecorder()

	h.Proxy(w, req)

	time.Sleep(100 * time.Millisecond)
	if receivedReq == nil {
		t.Fatal("agent did not receive request")
	}

	for _, h := range []string{"Connection", "Keep-Alive", "Transfer-Encoding", "Upgrade"} {
		if _, ok := receivedReq.Headers[h]; ok {
			t.Errorf("hop-by-hop header %q should have been stripped from request", h)
		}
	}
	if _, ok := receivedReq.Headers["Content-Type"]; !ok {
		t.Error("Content-Type header should have been forwarded")
	}
	if _, ok := receivedReq.Headers["X-Custom"]; !ok {
		t.Error("X-Custom header should have been forwarded")
	}
}

func TestProxyHandler_HopByHopHeadersStrippedFromResponse(t *testing.T) {
	agent := setupMockAgent(t, "hop-resp-slug", func(req *FrameRequest) *FrameResponse {
		return &FrameResponse{
			ID:         req.ID,
			StatusCode: 200,
			Headers: map[string][]string{
				"Content-Type":      {"application/json"},
				"Connection":        {"keep-alive"},
				"Keep-Alive":        {"timeout=5"},
				"Transfer-Encoding": {"chunked"},
				"Upgrade":           {"websocket"},
				"X-Response-Custom": {"should-pass"},
			},
			Body: []byte("ok"),
		}
	})
	defer agent.cleanup()

	svc := &mockTunnelService{}
	logger := newTestLogger()
	h := NewHandler(svc, agent.registry, nil, logger)

	req := newProxyRequest("hop-resp-slug", "/test", "GET", nil, nil)
	w := httptest.NewRecorder()

	h.Proxy(w, req)

	if w.Code != http.StatusOK {
		t.Errorf("expected status 200, got %d", w.Code)
	}

	for _, name := range []string{"Connection", "Keep-Alive", "Transfer-Encoding", "Upgrade"} {
		if v := w.Header().Get(name); v != "" {
			t.Errorf("hop-by-hop header %q should have been stripped from response, got %q", name, v)
		}
	}
	if w.Header().Get("Content-Type") != "application/json" {
		t.Errorf("expected Content-Type application/json, got %q", w.Header().Get("Content-Type"))
	}
	if w.Header().Get("X-Response-Custom") != "should-pass" {
		t.Errorf("expected X-Response-Custom should-pass, got %q", w.Header().Get("X-Response-Custom"))
	}
}

func TestProxyHandler_Timeout(t *testing.T) {
	agent := setupMockAgent(t, "timeout-slug", func(req *FrameRequest) *FrameResponse {
		time.Sleep(5 * time.Second)
		return &FrameResponse{
			ID:         req.ID,
			StatusCode: 200,
			Headers:    map[string][]string{},
			Body:       []byte("too late"),
		}
	})
	defer agent.cleanup()

	svc := &mockTunnelService{}
	logger := newTestLogger()
	h := NewHandler(svc, agent.registry, nil, logger)
	h.SetRequestTimeout(100 * time.Millisecond)

	agent.conn.Timeout = 100 * time.Millisecond

	req := newProxyRequest("timeout-slug", "/slow", "GET", nil, nil)
	w := httptest.NewRecorder()

	h.Proxy(w, req)

	if w.Code != http.StatusGatewayTimeout {
		t.Errorf("expected status 504, got %d", w.Code)
	}
}

func TestProxyHandler_AgentError(t *testing.T) {
	agent := setupMockAgent(t, "error-slug", func(req *FrameRequest) *FrameResponse {
		return &FrameResponse{
			ID:         req.ID,
			StatusCode: 502,
			Headers:    map[string][]string{},
			Body:       nil,
			Error:      "connection refused",
		}
	})
	defer agent.cleanup()

	svc := &mockTunnelService{}
	logger := newTestLogger()
	h := NewHandler(svc, agent.registry, nil, logger)

	req := newProxyRequest("error-slug", "/test", "GET", nil, nil)
	w := httptest.NewRecorder()

	h.Proxy(w, req)

	if w.Code != http.StatusBadGateway {
		t.Errorf("expected status 502, got %d", w.Code)
	}
}

func TestProxyHandler_AgentErrorWithStatusCode(t *testing.T) {
	agent := setupMockAgent(t, "err-status-slug", func(req *FrameRequest) *FrameResponse {
		return &FrameResponse{
			ID:         req.ID,
			StatusCode: 500,
			Headers: map[string][]string{
				"Content-Type": {"text/plain"},
			},
			Body:  []byte("internal error"),
			Error: "local server error",
		}
	})
	defer agent.cleanup()

	svc := &mockTunnelService{}
	logger := newTestLogger()
	h := NewHandler(svc, agent.registry, nil, logger)

	req := newProxyRequest("err-status-slug", "/test", "GET", nil, nil)
	w := httptest.NewRecorder()

	h.Proxy(w, req)

	if w.Code != http.StatusInternalServerError {
		t.Errorf("expected status 500, got %d", w.Code)
	}
	if w.Body.String() != "internal error" {
		t.Errorf("expected body %q, got %q", "internal error", w.Body.String())
	}
}

func TestProxyHandler_EmptySlug(t *testing.T) {
	registry := NewRegistry()
	svc := &mockTunnelService{}
	logger := newTestLogger()
	h := NewHandler(svc, registry, nil, logger)

	req := httptest.NewRequest("GET", "/t//test", nil)
	rctx := chi.NewRouteContext()
	rctx.URLParams.Add("slug", "")
	rctx.URLParams.Add("*", "test")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, rctx))

	w := httptest.NewRecorder()
	h.Proxy(w, req)

	if w.Code != http.StatusNotFound {
		t.Errorf("expected status 404, got %d", w.Code)
	}
}

func TestProxyHandler_QueryStringPreserved(t *testing.T) {
	var receivedReq *FrameRequest
	agent := setupMockAgent(t, "query-slug", func(req *FrameRequest) *FrameResponse {
		receivedReq = req
		return &FrameResponse{
			ID:         req.ID,
			StatusCode: 200,
			Headers:    map[string][]string{},
			Body:       []byte("ok"),
		}
	})
	defer agent.cleanup()

	svc := &mockTunnelService{}
	logger := newTestLogger()
	h := NewHandler(svc, agent.registry, nil, logger)

	req := newProxyRequest("query-slug", "/search?q=hello&page=2&limit=10", "GET", nil, nil)
	w := httptest.NewRecorder()

	h.Proxy(w, req)

	time.Sleep(100 * time.Millisecond)
	if receivedReq == nil {
		t.Fatal("agent did not receive request")
	}
	expectedPath := "/search?q=hello&page=2&limit=10"
	if receivedReq.Path != expectedPath {
		t.Errorf("expected path %q, got %q", expectedPath, receivedReq.Path)
	}
}

func TestProxyHandler_MultipleStatusCodes(t *testing.T) {
	tests := []struct {
		name       string
		statusCode int
	}{
		{"200 OK", 200},
		{"201 Created", 201},
		{"204 No Content", 204},
		{"301 Redirect", 301},
		{"400 Bad Request", 400},
		{"404 Not Found", 404},
		{"500 Internal Server Error", 500},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			slug := fmt.Sprintf("status-%d-slug", tt.statusCode)
			agent := setupMockAgent(t, slug, func(req *FrameRequest) *FrameResponse {
				return &FrameResponse{
					ID:         req.ID,
					StatusCode: tt.statusCode,
					Headers:    map[string][]string{},
					Body:       []byte("body"),
				}
			})
			defer agent.cleanup()

			svc := &mockTunnelService{}
			logger := newTestLogger()
			h := NewHandler(svc, agent.registry, nil, logger)

			req := newProxyRequest(slug, "/test", "GET", nil, nil)
			w := httptest.NewRecorder()

			h.Proxy(w, req)

			if w.Code != tt.statusCode {
				t.Errorf("expected status %d, got %d", tt.statusCode, w.Code)
			}
		})
	}
}

func TestFilterHopByHopHeaders(t *testing.T) {
	h := http.Header{}
	h.Set("Content-Type", "application/json")
	h.Set("Connection", "keep-alive")
	h.Set("Keep-Alive", "timeout=5")
	h.Set("Transfer-Encoding", "chunked")
	h.Set("Upgrade", "websocket")
	h.Set("Proxy-Authenticate", "Basic")
	h.Set("Proxy-Authorization", "Basic abc")
	h.Set("TE", "trailers")
	h.Set("Trailers", "X-Checksum")
	h.Set("X-Custom", "value")

	filtered := filterHopByHopHeaders(h)

	if _, ok := filtered["Content-Type"]; !ok {
		t.Error("Content-Type should be preserved")
	}
	if _, ok := filtered["X-Custom"]; !ok {
		t.Error("X-Custom should be preserved")
	}

	for _, name := range []string{"Connection", "Keep-Alive", "Transfer-Encoding", "Upgrade", "Proxy-Authenticate", "Proxy-Authorization", "TE", "Trailers"} {
		if _, ok := filtered[name]; ok {
			t.Errorf("hop-by-hop header %q should have been filtered", name)
		}
	}
}

func TestIsHopByHopHeader(t *testing.T) {
	hopByHop := []string{
		"Connection", "connection", "CONNECTION",
		"Keep-Alive", "keep-alive",
		"Proxy-Authenticate", "proxy-authenticate",
		"Proxy-Authorization", "proxy-authorization",
		"TE", "te",
		"Trailers", "trailers",
		"Transfer-Encoding", "transfer-encoding",
		"Upgrade", "upgrade",
	}

	for _, h := range hopByHop {
		if !isHopByHopHeader(h) {
			t.Errorf("expected %q to be a hop-by-hop header", h)
		}
	}

	notHopByHop := []string{
		"Content-Type", "Authorization", "Accept", "Host", "X-Custom",
	}

	for _, h := range notHopByHop {
		if isHopByHopHeader(h) {
			t.Errorf("expected %q to NOT be a hop-by-hop header", h)
		}
	}
}
