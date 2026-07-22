package main

import (
	"context"
	"fmt"
	"log/slog"
	"math"
	"math/rand"
	"net/http"
	"sync"
	"time"

	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/tunnel"
	"github.com/coder/websocket"
)

type BackoffConfig struct {
	InitialDelay time.Duration
	MaxDelay     time.Duration
	Multiplier   float64
	JitterPct    float64
}

var DefaultBackoff = BackoffConfig{
	InitialDelay: 1 * time.Second,
	MaxDelay:     30 * time.Second,
	Multiplier:   2.0,
	JitterPct:    0.25,
}

type DialFunc func(ctx context.Context) (*websocket.Conn, error)

type Connector struct {
	port    int
	proxy   *Proxy
	logger  *slog.Logger
	backoff BackoffConfig
	dialFn  DialFunc

	mu        sync.Mutex
	attempt   int
	connected bool
	onConnect func(slug string)
}

func NewConnector(port int, proxy *Proxy, logger *slog.Logger, dialFn DialFunc) *Connector {
	return &Connector{
		port:    port,
		proxy:   proxy,
		logger:  logger,
		backoff: DefaultBackoff,
		dialFn:  dialFn,
	}
}

func (c *Connector) SetBackoff(cfg BackoffConfig) {
	c.backoff = cfg
}

func (c *Connector) OnConnect(fn func(slug string)) {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.onConnect = fn
}

func (c *Connector) Run(ctx context.Context) error {
	for {
		select {
		case <-ctx.Done():
			c.logger.Info("connector shutting down (clean exit)")
			return ctx.Err()
		default:
		}

		ws, err := c.dialFn(ctx)
		if err != nil {
			if ctx.Err() != nil {
				return ctx.Err()
			}
			c.logger.Error("dial failed", "error", err)
			c.waitBackoff(ctx)
			continue
		}

		c.mu.Lock()
		c.connected = true
		c.attempt = 0
		c.mu.Unlock()

		c.logger.Info("tunnel connected")

		if c.onConnect != nil {
			c.onConnect("")
		}

		dropReason := c.readLoop(ctx, ws)

		c.mu.Lock()
		c.connected = false
		c.mu.Unlock()

		ws.Close(websocket.StatusNormalClosure, "")

		if ctx.Err() != nil {
			c.logger.Info("connector shutting down (clean exit)")
			return ctx.Err()
		}

		c.logger.Warn("tunnel dropped unexpectedly", "reason", dropReason)

		c.mu.Lock()
		c.attempt++
		c.mu.Unlock()

		c.waitBackoff(ctx)
	}
}

func (c *Connector) readLoop(ctx context.Context, ws *websocket.Conn) string {
	done := make(chan string, 1)

	go func() {
		for {
			_, data, err := ws.Read(ctx)
			if err != nil {
				select {
				case done <- fmt.Sprintf("read error: %v", err):
				default:
				}
				return
			}

			req, err := tunnel.DecodeFrameRequest(data)
			if err != nil {
				c.logger.Error("failed to decode frame request", "error", err)
				continue
			}

			resp := c.proxy.Forward(req)

			respData, err := tunnel.EncodeFrameResponse(resp)
			if err != nil {
				c.logger.Error("failed to encode frame response", "error", err)
				continue
			}

			if err := ws.Write(ctx, websocket.MessageBinary, respData); err != nil {
				select {
				case done <- fmt.Sprintf("write error: %v", err):
				default:
				}
				return
			}
		}
	}()

	pingTicker := time.NewTicker(25 * time.Second)
	defer pingTicker.Stop()

	for {
		select {
		case reason := <-done:
			return reason
		case <-ctx.Done():
			return "context cancelled"
		case <-pingTicker.C:
			pingCtx, cancel := context.WithTimeout(ctx, 10*time.Second)
			if err := ws.Ping(pingCtx); err != nil {
				cancel()
				return fmt.Sprintf("ping failed: %v", err)
			}
			cancel()
		}
	}
}

func (c *Connector) waitBackoff(ctx context.Context) {
	c.mu.Lock()
	attempt := c.attempt
	c.mu.Unlock()

	delay := c.computeBackoff(attempt)
	c.logger.Info("reconnecting", "attempt", attempt+1, "delay", delay)

	select {
	case <-time.After(delay):
	case <-ctx.Done():
	}
}

func (c *Connector) computeBackoff(attempt int) time.Duration {
	base := float64(c.backoff.InitialDelay)
	delay := base * math.Pow(c.backoff.Multiplier, float64(attempt))

	if delay > float64(c.backoff.MaxDelay) {
		delay = float64(c.backoff.MaxDelay)
	}

	if c.backoff.JitterPct > 0 {
		jitter := delay * c.backoff.JitterPct
		delay += (rand.Float64()*2 - 1) * jitter
	}

	if delay < 0 {
		delay = 0
	}

	return time.Duration(delay)
}

func (c *Connector) IsConnected() bool {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.connected
}

func MakeDialFunc(serverURL, apiKey string, slug string) DialFunc {
	return func(ctx context.Context) (*websocket.Conn, error) {
		url := serverURL + "/api/v1/tunnels/connect"

		header := http.Header{}
		header.Set("Authorization", "Bearer "+apiKey)
		if slug != "" {
			header.Set("X-Tunnel-Slug", slug)
		}

		ws, _, err := websocket.Dial(ctx, url, &websocket.DialOptions{
			HTTPHeader: header,
		})
		return ws, err
	}
}
