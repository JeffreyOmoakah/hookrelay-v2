package tunnel

import (
	"bytes"
	"fmt"
	"testing"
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
