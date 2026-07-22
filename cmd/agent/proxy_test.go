package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"

	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/tunnel"
)

func firstHeader(headers map[string][]string, key string) string {
	vals := headers[key]
	if len(vals) == 0 {
		return ""
	}
	return vals[0]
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

func TestProxyForwardGetRequest(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != "GET" {
			t.Errorf("expected GET, got %s", r.Method)
		}
		if r.URL.Path != "/api/test" {
			t.Errorf("expected path /api/test, got %s", r.URL.Path)
		}
		if r.URL.Query().Get("page") != "2" {
			t.Errorf("expected query param page=2, got %s", r.URL.Query().Get("page"))
		}
		if r.Header.Get("X-Custom") != "hello" {
			t.Errorf("expected X-Custom header 'hello', got %s", r.Header.Get("X-Custom"))
		}

		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("X-Response-Id", "resp-123")
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(map[string]string{"status": "ok"})
	}))
	defer server.Close()

	port := server.Listener.Addr().(*net.TCPAddr).Port
	proxy := NewProxy(port)

	frameReq := &tunnel.FrameRequest{
		ID:     "test-get-1",
		Method: "GET",
		Path:   "/api/test?page=2",
		Headers: map[string][]string{
			"X-Custom": {"hello"},
			"Accept":   {"application/json"},
		},
		Body: nil,
	}

	resp := proxy.Forward(frameReq)

	if resp.ID != "test-get-1" {
		t.Errorf("expected ID 'test-get-1', got %s", resp.ID)
	}
	if resp.StatusCode != http.StatusOK {
		t.Errorf("expected status 200, got %d", resp.StatusCode)
	}
	if resp.Error != "" {
		t.Errorf("expected no error, got %q", resp.Error)
	}
	if ct := firstHeader(resp.Headers, "Content-Type"); ct != "application/json" {
		t.Errorf("expected Content-Type application/json, got %q", ct)
	}
	if rid := firstHeader(resp.Headers, "X-Response-Id"); rid != "resp-123" {
		t.Errorf("expected X-Response-Id resp-123, got %q", rid)
	}

	var body map[string]string
	if err := json.Unmarshal(resp.Body, &body); err != nil {
		t.Fatalf("failed to unmarshal response body: %v", err)
	}
	if body["status"] != "ok" {
		t.Errorf("expected status 'ok', got %q", body["status"])
	}
}

func TestProxyForwardPostJSON(t *testing.T) {
	var receivedBody map[string]any
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != "POST" {
			t.Errorf("expected POST, got %s", r.Method)
		}
		if r.Header.Get("Content-Type") != "application/json" {
			t.Errorf("expected Content-Type application/json, got %s", r.Header.Get("Content-Type"))
		}

		bodyBytes, _ := io.ReadAll(r.Body)
		json.Unmarshal(bodyBytes, &receivedBody)

		w.WriteHeader(http.StatusCreated)
		w.Write([]byte(`{"created":true}`))
	}))
	defer server.Close()

	port := server.Listener.Addr().(*net.TCPAddr).Port
	proxy := NewProxy(port)

	frameReq := &tunnel.FrameRequest{
		ID:     "test-post-json-1",
		Method: "POST",
		Path:   "/api/create",
		Headers: map[string][]string{
			"Content-Type": {"application/json"},
		},
		Body: []byte(`{"name":"test","value":42}`),
	}

	resp := proxy.Forward(frameReq)

	if resp.StatusCode != http.StatusCreated {
		t.Errorf("expected status 201, got %d", resp.StatusCode)
	}
	if resp.Error != "" {
		t.Errorf("expected no error, got %q", resp.Error)
	}
	if receivedBody["name"] != "test" {
		t.Errorf("expected name 'test', got %v", receivedBody["name"])
	}
	if string(resp.Body) != `{"created":true}` {
		t.Errorf("expected body '{\"created\":true}', got %q", string(resp.Body))
	}
}

func TestProxyForwardPostForm(t *testing.T) {
	var receivedForm url.Values
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != "POST" {
			t.Errorf("expected POST, got %s", r.Method)
		}
		if r.Header.Get("Content-Type") != "application/x-www-form-urlencoded" {
			t.Errorf("expected Content-Type application/x-www-form-urlencoded, got %s", r.Header.Get("Content-Type"))
		}

		r.ParseForm()
		receivedForm = r.PostForm

		w.WriteHeader(http.StatusOK)
		w.Write([]byte("form received"))
	}))
	defer server.Close()

	port := server.Listener.Addr().(*net.TCPAddr).Port
	proxy := NewProxy(port)

	formData := "field1=value1&field2=value2"
	frameReq := &tunnel.FrameRequest{
		ID:     "test-post-form-1",
		Method: "POST",
		Path:   "/submit",
		Headers: map[string][]string{
			"Content-Type": {"application/x-www-form-urlencoded"},
		},
		Body: []byte(formData),
	}

	resp := proxy.Forward(frameReq)

	if resp.StatusCode != http.StatusOK {
		t.Errorf("expected status 200, got %d", resp.StatusCode)
	}
	if resp.Error != "" {
		t.Errorf("expected no error, got %q", resp.Error)
	}
	if receivedForm.Get("field1") != "value1" {
		t.Errorf("expected field1=value1, got %q", receivedForm.Get("field1"))
	}
	if receivedForm.Get("field2") != "value2" {
		t.Errorf("expected field2=value2, got %q", receivedForm.Get("field2"))
	}
	if string(resp.Body) != "form received" {
		t.Errorf("expected body 'form received', got %q", string(resp.Body))
	}
}

func TestProxyForwardConnectionRefused(t *testing.T) {
	port := freePort(t)
	proxy := NewProxy(port)

	frameReq := &tunnel.FrameRequest{
		ID:     "test-refused-1",
		Method: "GET",
		Path:   "/anything",
		Headers: map[string][]string{
			"Accept": {"*/*"},
		},
		Body: nil,
	}

	resp := proxy.Forward(frameReq)

	if resp.ID != "test-refused-1" {
		t.Errorf("expected ID 'test-refused-1', got %s", resp.ID)
	}
	if resp.StatusCode != http.StatusBadGateway {
		t.Errorf("expected status 502, got %d", resp.StatusCode)
	}
	if resp.Error == "" {
		t.Error("expected error message for connection refused, got empty string")
	}
	if !strings.Contains(resp.Error, "connection refused") {
		t.Errorf("expected error to mention 'connection refused', got %q", resp.Error)
	}
	if !strings.Contains(resp.Error, fmt.Sprintf("localhost:%d", port)) {
		t.Errorf("expected error to mention port %d, got %q", port, resp.Error)
	}
	if len(resp.Body) != 0 {
		t.Errorf("expected empty body on error, got %d bytes", len(resp.Body))
	}
}

func TestProxyForwardStripsHopByHopHeaders(t *testing.T) {
	var receivedHeaders http.Header
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		receivedHeaders = r.Header.Clone()

		w.Header().Set("Connection", "keep-alive")
		w.Header().Set("Transfer-Encoding", "chunked")
		w.Header().Set("Keep-Alive", "timeout=5")
		w.Header().Set("X-Good-Header", "should-remain")
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("ok"))
	}))
	defer server.Close()

	port := server.Listener.Addr().(*net.TCPAddr).Port
	proxy := NewProxy(port)

	frameReq := &tunnel.FrameRequest{
		ID:     "test-hopbyhop-1",
		Method: "GET",
		Path:   "/test",
		Headers: map[string][]string{
			"Connection":       {"keep-alive"},
			"Transfer-Encoding": {"chunked"},
			"Keep-Alive":       {"timeout=5"},
			"X-Good-Header":    {"should-remain"},
		},
		Body: nil,
	}

	resp := proxy.Forward(frameReq)

	if resp.StatusCode != http.StatusOK {
		t.Errorf("expected status 200, got %d", resp.StatusCode)
	}

	if got := receivedHeaders.Get("Connection"); got != "" {
		t.Errorf("hop-by-hop header 'Connection' should have been stripped, got %q", got)
	}
	if got := receivedHeaders.Get("Transfer-Encoding"); got != "" {
		t.Errorf("hop-by-hop header 'Transfer-Encoding' should have been stripped, got %q", got)
	}
	if got := receivedHeaders.Get("Keep-Alive"); got != "" {
		t.Errorf("hop-by-hop header 'Keep-Alive' should have been stripped, got %q", got)
	}
	if got := receivedHeaders.Get("X-Good-Header"); got != "should-remain" {
		t.Errorf("non-hop-by-hop header 'X-Good-Header' should remain, got %q", got)
	}

	if got := firstHeader(resp.Headers, "Connection"); got != "" {
		t.Errorf("response hop-by-hop header 'Connection' should have been stripped, got %q", got)
	}
	if got := firstHeader(resp.Headers, "Transfer-Encoding"); got != "" {
		t.Errorf("response hop-by-hop header 'Transfer-Encoding' should have been stripped, got %q", got)
	}
	if got := firstHeader(resp.Headers, "Keep-Alive"); got != "" {
		t.Errorf("response hop-by-hop header 'Keep-Alive' should have been stripped, got %q", got)
	}
	if got := firstHeader(resp.Headers, "X-Good-Header"); got != "should-remain" {
		t.Errorf("response non-hop-by-hop header 'X-Good-Header' should remain, got %q", got)
	}
}

func TestProxyForwardEmptyBody(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != "DELETE" {
			t.Errorf("expected DELETE, got %s", r.Method)
		}
		bodyBytes, _ := io.ReadAll(r.Body)
		if len(bodyBytes) != 0 {
			t.Errorf("expected empty body, got %d bytes", len(bodyBytes))
		}
		w.WriteHeader(http.StatusNoContent)
	}))
	defer server.Close()

	port := server.Listener.Addr().(*net.TCPAddr).Port
	proxy := NewProxy(port)

	frameReq := &tunnel.FrameRequest{
		ID:      "test-empty-1",
		Method:  "DELETE",
		Path:    "/resource/123",
		Headers: map[string][]string{},
		Body:    nil,
	}

	resp := proxy.Forward(frameReq)

	if resp.StatusCode != http.StatusNoContent {
		t.Errorf("expected status 204, got %d", resp.StatusCode)
	}
	if resp.Error != "" {
		t.Errorf("expected no error, got %q", resp.Error)
	}
	if len(resp.Body) != 0 {
		t.Errorf("expected empty body, got %d bytes", len(resp.Body))
	}
}

func TestProxyForwardPreservesQueryString(t *testing.T) {
	var receivedQuery url.Values
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		receivedQuery = r.URL.Query()
		w.WriteHeader(http.StatusOK)
	}))
	defer server.Close()

	port := server.Listener.Addr().(*net.TCPAddr).Port
	proxy := NewProxy(port)

	frameReq := &tunnel.FrameRequest{
		ID:      "test-query-1",
		Method:  "GET",
		Path:    "/search?q=hello+world&limit=10&offset=20",
		Headers: map[string][]string{},
		Body:    nil,
	}

	resp := proxy.Forward(frameReq)

	if resp.StatusCode != http.StatusOK {
		t.Errorf("expected status 200, got %d", resp.StatusCode)
	}
	if receivedQuery.Get("q") != "hello world" {
		t.Errorf("expected q='hello world', got %q", receivedQuery.Get("q"))
	}
	if receivedQuery.Get("limit") != "10" {
		t.Errorf("expected limit='10', got %q", receivedQuery.Get("limit"))
	}
	if receivedQuery.Get("offset") != "20" {
		t.Errorf("expected offset='20', got %q", receivedQuery.Get("offset"))
	}
}

func TestProxyForwardMultipleHeaderValues(t *testing.T) {
	var receivedHeaders http.Header
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		receivedHeaders = r.Header.Clone()
		w.WriteHeader(http.StatusOK)
	}))
	defer server.Close()

	port := server.Listener.Addr().(*net.TCPAddr).Port
	proxy := NewProxy(port)

	frameReq := &tunnel.FrameRequest{
		ID:     "test-multi-header-1",
		Method: "GET",
		Path:   "/test",
		Headers: map[string][]string{
			"Accept":     {"application/json", "text/plain"},
			"X-Custom":   {"val1", "val2", "val3"},
		},
		Body: nil,
	}

	resp := proxy.Forward(frameReq)

	if resp.StatusCode != http.StatusOK {
		t.Errorf("expected status 200, got %d", resp.StatusCode)
	}

	acceptValues := receivedHeaders.Values("Accept")
	if len(acceptValues) != 2 {
		t.Errorf("expected 2 Accept values, got %d", len(acceptValues))
	}
	customValues := receivedHeaders.Values("X-Custom")
	if len(customValues) != 3 {
		t.Errorf("expected 3 X-Custom values, got %d", len(customValues))
	}
}

func TestIsHopByHopHeader(t *testing.T) {
	hopHeaders := []string{
		"Connection", "connection", "CONNECTION",
		"Keep-Alive", "keep-alive",
		"Proxy-Authenticate", "proxy-authenticate",
		"Proxy-Authorization", "proxy-authorization",
		"Te", "te",
		"Trailers", "trailers",
		"Transfer-Encoding", "transfer-encoding",
		"Upgrade", "upgrade",
	}
	for _, h := range hopHeaders {
		if !isHopByHopHeader(h) {
			t.Errorf("expected %q to be classified as hop-by-hop", h)
		}
	}

	nonHopHeaders := []string{
		"Content-Type", "Authorization", "Accept", "X-Custom", "Host",
	}
	for _, h := range nonHopHeaders {
		if isHopByHopHeader(h) {
			t.Errorf("expected %q to NOT be classified as hop-by-hop", h)
		}
	}
}
