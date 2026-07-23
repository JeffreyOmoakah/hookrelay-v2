package tunnel

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"runtime"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/coder/websocket"
)

func TestFrameRequestRoundTrip(t *testing.T) {
	original := &FrameRequest{
		ID:     "req-123",
		Method: "POST",
		Path:   "/api/v1/users?page=1&limit=10",
		Headers: map[string][]string{
			"Content-Type":  {"application/json"},
			"Authorization": {"Bearer token123"},
			"X-Custom":      {"val1", "val2"},
		},
		Body: []byte(`{"name":"test","email":"test@example.com"}`),
	}

	encoded, err := EncodeFrameRequest(original)
	if err != nil {
		t.Fatalf("EncodeFrameRequest failed: %v", err)
	}

	decoded, err := DecodeFrameRequest(encoded)
	if err != nil {
		t.Fatalf("DecodeFrameRequest failed: %v", err)
	}

	if decoded.ID != original.ID {
		t.Errorf("ID mismatch: got %q, want %q", decoded.ID, original.ID)
	}
	if decoded.Method != original.Method {
		t.Errorf("Method mismatch: got %q, want %q", decoded.Method, original.Method)
	}
	if decoded.Path != original.Path {
		t.Errorf("Path mismatch: got %q, want %q", decoded.Path, original.Path)
	}
	if !bytes.Equal(decoded.Body, original.Body) {
		t.Errorf("Body mismatch: got %q, want %q", decoded.Body, original.Body)
	}
	if len(decoded.Headers) != len(original.Headers) {
		t.Fatalf("Headers length mismatch: got %d, want %d", len(decoded.Headers), len(original.Headers))
	}
	for k, v := range original.Headers {
		dv, ok := decoded.Headers[k]
		if !ok {
			t.Errorf("missing header %q", k)
			continue
		}
		if len(dv) != len(v) {
			t.Errorf("header %q values length mismatch: got %d, want %d", k, len(dv), len(v))
			continue
		}
		for i := range v {
			if dv[i] != v[i] {
				t.Errorf("header %q[%d] mismatch: got %q, want %q", k, i, dv[i], v[i])
			}
		}
	}
}

func TestFrameRequestEmptyBody(t *testing.T) {
	original := &FrameRequest{
		ID:     "req-empty",
		Method: "GET",
		Path:   "/health",
		Headers: map[string][]string{
			"Accept": {"*/*"},
		},
		Body: nil,
	}

	encoded, err := EncodeFrameRequest(original)
	if err != nil {
		t.Fatalf("EncodeFrameRequest failed: %v", err)
	}

	decoded, err := DecodeFrameRequest(encoded)
	if err != nil {
		t.Fatalf("DecodeFrameRequest failed: %v", err)
	}

	if decoded.ID != original.ID {
		t.Errorf("ID mismatch: got %q, want %q", decoded.ID, original.ID)
	}
	if decoded.Method != original.Method {
		t.Errorf("Method mismatch: got %q, want %q", decoded.Method, original.Method)
	}
	if decoded.Path != original.Path {
		t.Errorf("Path mismatch: got %q, want %q", decoded.Path, original.Path)
	}
	if len(decoded.Body) != 0 {
		t.Errorf("expected empty body, got %d bytes", len(decoded.Body))
	}
}

func TestFrameRequestLargeHeaders(t *testing.T) {
	headers := make(map[string][]string)
	for i := 0; i < 100; i++ {
		key := fmt.Sprintf("X-Header-%d", i)
		headers[key] = []string{fmt.Sprintf("value-%d-a", i), fmt.Sprintf("value-%d-b", i)}
	}

	original := &FrameRequest{
		ID:      "req-large-headers",
		Method:  "POST",
		Path:    "/upload",
		Headers: headers,
		Body:    []byte("data"),
	}

	encoded, err := EncodeFrameRequest(original)
	if err != nil {
		t.Fatalf("EncodeFrameRequest failed: %v", err)
	}

	decoded, err := DecodeFrameRequest(encoded)
	if err != nil {
		t.Fatalf("DecodeFrameRequest failed: %v", err)
	}

	if len(decoded.Headers) != 100 {
		t.Fatalf("expected 100 headers, got %d", len(decoded.Headers))
	}
	for i := 0; i < 100; i++ {
		key := fmt.Sprintf("X-Header-%d", i)
		dv, ok := decoded.Headers[key]
		if !ok {
			t.Errorf("missing header %q", key)
			continue
		}
		if len(dv) != 2 {
			t.Errorf("header %q: expected 2 values, got %d", key, len(dv))
			continue
		}
		if dv[0] != fmt.Sprintf("value-%d-a", i) {
			t.Errorf("header %q[0] mismatch: got %q", key, dv[0])
		}
		if dv[1] != fmt.Sprintf("value-%d-b", i) {
			t.Errorf("header %q[1] mismatch: got %q", key, dv[1])
		}
	}
}

func TestFrameResponseRoundTrip(t *testing.T) {
	original := &FrameResponse{
		ID:         "resp-456",
		StatusCode: 200,
		Headers: map[string][]string{
			"Content-Type": {"application/json"},
			"X-Request-Id": {"req-123"},
		},
		Body:  []byte(`{"status":"ok","data":[1,2,3]}`),
		Error: "",
	}

	encoded, err := EncodeFrameResponse(original)
	if err != nil {
		t.Fatalf("EncodeFrameResponse failed: %v", err)
	}

	decoded, err := DecodeFrameResponse(encoded)
	if err != nil {
		t.Fatalf("DecodeFrameResponse failed: %v", err)
	}

	if decoded.ID != original.ID {
		t.Errorf("ID mismatch: got %q, want %q", decoded.ID, original.ID)
	}
	if decoded.StatusCode != original.StatusCode {
		t.Errorf("StatusCode mismatch: got %d, want %d", decoded.StatusCode, original.StatusCode)
	}
	if !bytes.Equal(decoded.Body, original.Body) {
		t.Errorf("Body mismatch: got %q, want %q", decoded.Body, original.Body)
	}
	if decoded.Error != original.Error {
		t.Errorf("Error mismatch: got %q, want %q", decoded.Error, original.Error)
	}
	if len(decoded.Headers) != len(original.Headers) {
		t.Fatalf("Headers length mismatch: got %d, want %d", len(decoded.Headers), len(original.Headers))
	}
	for k, v := range original.Headers {
		dv, ok := decoded.Headers[k]
		if !ok {
			t.Errorf("missing header %q", k)
			continue
		}
		if len(dv) != len(v) {
			t.Errorf("header %q values length mismatch: got %d, want %d", k, len(dv), len(v))
			continue
		}
		for i := range v {
			if dv[i] != v[i] {
				t.Errorf("header %q[%d] mismatch: got %q, want %q", k, i, dv[i], v[i])
			}
		}
	}
}

func TestFrameResponseEmptyBody(t *testing.T) {
	original := &FrameResponse{
		ID:         "resp-empty",
		StatusCode: 204,
		Headers:    map[string][]string{},
		Body:       nil,
		Error:      "",
	}

	encoded, err := EncodeFrameResponse(original)
	if err != nil {
		t.Fatalf("EncodeFrameResponse failed: %v", err)
	}

	decoded, err := DecodeFrameResponse(encoded)
	if err != nil {
		t.Fatalf("DecodeFrameResponse failed: %v", err)
	}

	if decoded.StatusCode != 204 {
		t.Errorf("StatusCode mismatch: got %d, want 204", decoded.StatusCode)
	}
	if len(decoded.Body) != 0 {
		t.Errorf("expected empty body, got %d bytes", len(decoded.Body))
	}
}

func TestFrameResponseWithError(t *testing.T) {
	original := &FrameResponse{
		ID:         "resp-err",
		StatusCode: 502,
		Headers:    map[string][]string{},
		Body:       nil,
		Error:      "connection refused",
	}

	encoded, err := EncodeFrameResponse(original)
	if err != nil {
		t.Fatalf("EncodeFrameResponse failed: %v", err)
	}

	decoded, err := DecodeFrameResponse(encoded)
	if err != nil {
		t.Fatalf("DecodeFrameResponse failed: %v", err)
	}

	if decoded.Error != "connection refused" {
		t.Errorf("Error mismatch: got %q, want %q", decoded.Error, "connection refused")
	}
	if decoded.StatusCode != 502 {
		t.Errorf("StatusCode mismatch: got %d, want 502", decoded.StatusCode)
	}
}

func TestFrameResponseLargeHeaders(t *testing.T) {
	headers := make(map[string][]string)
	for i := 0; i < 100; i++ {
		key := fmt.Sprintf("X-Response-Header-%d", i)
		headers[key] = []string{fmt.Sprintf("resp-value-%d", i)}
	}

	original := &FrameResponse{
		ID:         "resp-large",
		StatusCode: 200,
		Headers:    headers,
		Body:       []byte("response body"),
	}

	encoded, err := EncodeFrameResponse(original)
	if err != nil {
		t.Fatalf("EncodeFrameResponse failed: %v", err)
	}

	decoded, err := DecodeFrameResponse(encoded)
	if err != nil {
		t.Fatalf("DecodeFrameResponse failed: %v", err)
	}

	if len(decoded.Headers) != 100 {
		t.Fatalf("expected 100 headers, got %d", len(decoded.Headers))
	}
	for i := 0; i < 100; i++ {
		key := fmt.Sprintf("X-Response-Header-%d", i)
		dv, ok := decoded.Headers[key]
		if !ok {
			t.Errorf("missing header %q", key)
			continue
		}
		expected := fmt.Sprintf("resp-value-%d", i)
		if dv[0] != expected {
			t.Errorf("header %q mismatch: got %q, want %q", key, dv[0], expected)
		}
	}
}

func TestDecodeFrameRequestInvalidData(t *testing.T) {
	_, err := DecodeFrameRequest([]byte("not valid msgpack data \xff\xfe"))
	if err == nil {
		t.Error("expected error decoding invalid data, got nil")
	}
}

func TestDecodeFrameResponseInvalidData(t *testing.T) {
	_, err := DecodeFrameResponse([]byte("not valid msgpack data \xff\xfe"))
	if err == nil {
		t.Error("expected error decoding invalid data, got nil")
	}
}

func TestDispatchMultiplexing(t *testing.T) {
	const numRequests = 20

	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		wsConn, err := websocket.Accept(w, r, &websocket.AcceptOptions{
			InsecureSkipVerify: true,
		})
		if err != nil {
			t.Errorf("accept: %v", err)
			return
		}
		defer wsConn.Close(websocket.StatusNormalClosure, "")

		ctx := context.Background()

		requests := make([]*FrameRequest, numRequests)
		for i := 0; i < numRequests; i++ {
			_, data, err := wsConn.Read(ctx)
			if err != nil {
				t.Errorf("read %d: %v", i, err)
				return
			}
			req, err := DecodeFrameRequest(data)
			if err != nil {
				t.Errorf("decode %d: %v", i, err)
				return
			}
			requests[i] = req
		}

		for i := numRequests - 1; i >= 0; i-- {
			req := requests[i]
			resp := &FrameResponse{
				ID:         req.ID,
				StatusCode: 200,
				Headers:    map[string][]string{},
				Body:       []byte(fmt.Sprintf("response-for-%s", req.ID)),
			}
			data, err := EncodeFrameResponse(resp)
			if err != nil {
				t.Errorf("encode %d: %v", i, err)
				return
			}
			if err := wsConn.Write(ctx, websocket.MessageBinary, data); err != nil {
				t.Errorf("write %d: %v", i, err)
				return
			}
		}

		time.Sleep(2 * time.Second)
	}))
	defer server.Close()

	wsURL := "ws" + strings.TrimPrefix(server.URL, "http")
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	wsConn, _, err := websocket.Dial(ctx, wsURL, nil)
	if err != nil {
		t.Fatalf("dial: %v", err)
	}
	defer wsConn.Close(websocket.StatusNormalClosure, "")

	c := NewConn("test", wsConn, 5*time.Second)

	var wg sync.WaitGroup
	wg.Add(1)
	go func() {
		defer wg.Done()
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

	const n = numRequests
	results := make(chan *FrameResponse, n)
	errs := make(chan error, n)

	for i := 0; i < n; i++ {
		go func(idx int) {
			req := &FrameRequest{
				ID:      fmt.Sprintf("req-%d", idx),
				Method:  "GET",
				Path:    fmt.Sprintf("/path-%d", idx),
				Headers: map[string][]string{},
				Body:    nil,
			}
			resp, err := c.Dispatch(ctx, req)
			if err != nil {
				errs <- err
				return
			}
			results <- resp
		}(i)
	}

	received := make(map[string]string)
	for i := 0; i < n; i++ {
		select {
		case resp := <-results:
			received[resp.ID] = string(resp.Body)
		case err := <-errs:
			t.Errorf("dispatch error: %v", err)
		case <-time.After(5 * time.Second):
			t.Fatal("timeout waiting for results")
		}
	}

	for i := 0; i < n; i++ {
		id := fmt.Sprintf("req-%d", i)
		expected := fmt.Sprintf("response-for-%s", id)
		if received[id] != expected {
			t.Errorf("req %s: got body %q, want %q", id, received[id], expected)
		}
	}
}

func TestDispatchTimeout(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		wsConn, err := websocket.Accept(w, r, &websocket.AcceptOptions{
			InsecureSkipVerify: true,
		})
		if err != nil {
			return
		}
		defer wsConn.Close(websocket.StatusNormalClosure, "")

		time.Sleep(10 * time.Second)
	}))
	defer server.Close()

	wsURL := "ws" + strings.TrimPrefix(server.URL, "http")
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	wsConn, _, err := websocket.Dial(ctx, wsURL, nil)
	if err != nil {
		t.Fatalf("dial: %v", err)
	}
	defer wsConn.Close(websocket.StatusNormalClosure, "")

	c := NewConn("test", wsConn, 100*time.Millisecond)

	before := runtime.NumGoroutine()

	req := &FrameRequest{
		ID:      "timeout-req",
		Method:  "GET",
		Path:    "/timeout",
		Headers: map[string][]string{},
	}

	_, err = c.Dispatch(ctx, req)
	if !errors.Is(err, ErrRequestTimeout) {
		t.Errorf("expected ErrRequestTimeout, got %v", err)
	}

	c.mu.Lock()
	pendingCount := len(c.pending)
	c.mu.Unlock()
	if pendingCount != 0 {
		t.Errorf("expected empty pending map, got %d entries", pendingCount)
	}

	time.Sleep(200 * time.Millisecond)
	after := runtime.NumGoroutine()
	if after > before+2 {
		t.Errorf("potential goroutine leak: before=%d, after=%d", before, after)
	}
}

func TestDispatchConnectionClosed(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		wsConn, err := websocket.Accept(w, r, &websocket.AcceptOptions{
			InsecureSkipVerify: true,
		})
		if err != nil {
			return
		}
		time.Sleep(5 * time.Second)
		wsConn.Close(websocket.StatusNormalClosure, "")
	}))
	defer server.Close()

	wsURL := "ws" + strings.TrimPrefix(server.URL, "http")
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	wsConn, _, err := websocket.Dial(ctx, wsURL, nil)
	if err != nil {
		t.Fatalf("dial: %v", err)
	}
	defer wsConn.Close(websocket.StatusNormalClosure, "")

	c := NewConn("test", wsConn, 5*time.Second)

	go func() {
		time.Sleep(100 * time.Millisecond)
		c.Close()
	}()

	req := &FrameRequest{
		ID:      "close-req",
		Method:  "GET",
		Path:    "/close",
		Headers: map[string][]string{},
	}

	_, err = c.Dispatch(ctx, req)
	if !errors.Is(err, ErrConnClosed) && !errors.Is(err, ErrRequestTimeout) {
		t.Errorf("expected ErrConnClosed or ErrRequestTimeout, got %v", err)
	}
}

func TestHandleResponseUnknownID(t *testing.T) {
	c := NewConn("test", nil, 5*time.Second)

	resp := &FrameResponse{
		ID:         "unknown-id",
		StatusCode: 200,
	}

	handled := c.HandleResponse(resp)
	if handled {
		t.Error("expected HandleResponse to return false for unknown ID")
	}
}

func TestNewConn(t *testing.T) {
	c := NewConn("test-slug", nil, 15*time.Second)

	if c.Slug != "test-slug" {
		t.Errorf("expected slug %q, got %q", "test-slug", c.Slug)
	}
	if c.Timeout != 15*time.Second {
		t.Errorf("expected timeout %v, got %v", 15*time.Second, c.Timeout)
	}
	if c.pending == nil {
		t.Error("expected pending map to be initialized")
	}
	if c.closed == nil {
		t.Error("expected closed channel to be initialized")
	}
}

func TestConnCloseIdempotent(t *testing.T) {
	c := NewConn("test", nil, 5*time.Second)

	c.Close()
	c.Close()
	c.Close()

	select {
	case <-c.closed:
	default:
		t.Error("expected closed channel to be closed")
	}
}
