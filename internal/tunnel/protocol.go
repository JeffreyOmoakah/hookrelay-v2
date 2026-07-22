package tunnel

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/coder/websocket"
	"github.com/vmihailenco/msgpack/v5"
)

var (
	ErrRequestTimeout = errors.New("tunnel request timed out")
	ErrConnClosed     = errors.New("tunnel connection closed")
)

func EncodeFrameRequest(req *FrameRequest) ([]byte, error) {
	return msgpack.Marshal(req)
}

func DecodeFrameRequest(data []byte) (*FrameRequest, error) {
	var req FrameRequest
	if err := msgpack.Unmarshal(data, &req); err != nil {
		return nil, err
	}
	return &req, nil
}

func EncodeFrameResponse(resp *FrameResponse) ([]byte, error) {
	return msgpack.Marshal(resp)
}

func DecodeFrameResponse(data []byte) (*FrameResponse, error) {
	var resp FrameResponse
	if err := msgpack.Unmarshal(data, &resp); err != nil {
		return nil, err
	}
	return &resp, nil
}

func NewConn(slug string, ws *websocket.Conn, timeout time.Duration) *Conn {
	return &Conn{
		Slug:    slug,
		WS:      ws,
		Timeout: timeout,
		pending: make(map[string]chan FrameResponse),
		closed:  make(chan struct{}),
	}
}

func (c *Conn) Dispatch(ctx context.Context, req *FrameRequest) (*FrameResponse, error) {
	ch := make(chan FrameResponse, 1)

	c.mu.Lock()
	select {
	case <-c.closed:
		c.mu.Unlock()
		return nil, ErrConnClosed
	default:
		c.pending[req.ID] = ch
	}
	c.mu.Unlock()

	data, err := EncodeFrameRequest(req)
	if err != nil {
		c.removePending(req.ID)
		return nil, fmt.Errorf("encoding frame request: %w", err)
	}

	c.writeMu.Lock()
	writeErr := c.WS.Write(ctx, websocket.MessageBinary, data)
	c.writeMu.Unlock()
	if writeErr != nil {
		c.removePending(req.ID)
		return nil, writeErr
	}

	timeout := c.Timeout
	if timeout == 0 {
		timeout = 30 * time.Second
	}
	timer := time.NewTimer(timeout)
	defer timer.Stop()

	select {
	case resp, ok := <-ch:
		c.removePending(req.ID)
		if !ok {
			return nil, ErrConnClosed
		}
		return &resp, nil
	case <-timer.C:
		c.removePending(req.ID)
		return nil, ErrRequestTimeout
	case <-ctx.Done():
		c.removePending(req.ID)
		return nil, ctx.Err()
	case <-c.closed:
		c.removePending(req.ID)
		return nil, ErrConnClosed
	}
}

func (c *Conn) HandleResponse(resp *FrameResponse) bool {
	c.mu.Lock()
	ch, ok := c.pending[resp.ID]
	c.mu.Unlock()

	if !ok {
		return false
	}

	select {
	case ch <- *resp:
	default:
	}
	return true
}

func (c *Conn) Close() {
	c.mu.Lock()
	defer c.mu.Unlock()
	select {
	case <-c.closed:
	default:
		close(c.closed)
	}
}

func (c *Conn) removePending(id string) {
	c.mu.Lock()
	delete(c.pending, id)
	c.mu.Unlock()
}
