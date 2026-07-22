package main

import (
	"bytes"
	"fmt"
	"io"
	"net"
	"net/http"
	"strings"
	"time"

	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/tunnel"
)

var hopByHopHeaders = []string{
	"Connection",
	"Keep-Alive",
	"Proxy-Authenticate",
	"Proxy-Authorization",
	"Te",
	"Trailers",
	"Transfer-Encoding",
	"Upgrade",
}

type Proxy struct {
	port   int
	client *http.Client
}

func NewProxy(port int) *Proxy {
	return &Proxy{
		port: port,
		client: &http.Client{
			Timeout: 30 * time.Second,
			CheckRedirect: func(req *http.Request, via []*http.Request) error {
				return http.ErrUseLastResponse
			},
		},
	}
}

func (p *Proxy) Forward(req *tunnel.FrameRequest) *tunnel.FrameResponse {
	targetURL := fmt.Sprintf("http://localhost:%d%s", p.port, req.Path)

	var bodyReader io.Reader
	if len(req.Body) > 0 {
		bodyReader = bytes.NewReader(req.Body)
	}

	httpReq, err := http.NewRequest(req.Method, targetURL, bodyReader)
	if err != nil {
		return &tunnel.FrameResponse{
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

	resp, err := p.client.Do(httpReq)
	if err != nil {
		if isConnectionRefused(err) {
			return &tunnel.FrameResponse{
				ID:         req.ID,
				StatusCode: http.StatusBadGateway,
				Headers:    map[string][]string{},
				Error:      fmt.Sprintf("connection refused on localhost:%d", p.port),
			}
		}
		return &tunnel.FrameResponse{
			ID:         req.ID,
			StatusCode: http.StatusBadGateway,
			Headers:    map[string][]string{},
			Error:      fmt.Sprintf("upstream request failed: %v", err),
		}
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return &tunnel.FrameResponse{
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

	return &tunnel.FrameResponse{
		ID:         req.ID,
		StatusCode: resp.StatusCode,
		Headers:    headers,
		Body:       body,
	}
}

func isHopByHopHeader(h string) bool {
	lower := strings.ToLower(h)
	for _, hop := range hopByHopHeaders {
		if strings.ToLower(hop) == lower {
			return true
		}
	}
	return false
}

func isConnectionRefused(err error) bool {
	if opErr, ok := err.(*net.OpError); ok {
		if _, ok := opErr.Err.(*net.OpError); ok {
			return strings.Contains(err.Error(), "connection refused")
		}
		return strings.Contains(err.Error(), "connection refused")
	}
	return strings.Contains(err.Error(), "connection refused")
}
