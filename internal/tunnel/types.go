package tunnel

import (
	"context"
	"errors"
	"sync"
	"time"

	"github.com/coder/websocket"
	"github.com/jackc/pgx/v5/pgtype"

	repo "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/adapters/postgresql/sqlc"
)

var ErrInvalidAPIKey = errors.New("invalid API key")

type Status string

const (
	StatusActive   Status = "active"
	StatusInactive Status = "inactive"
)

type Tunnel struct {
	ID                 pgtype.UUID `json:"id"`
	CreatedAt          time.Time   `json:"created_at"`
	UpdatedAt          time.Time   `json:"updated_at"`
	UserID             pgtype.UUID `json:"user_id"`
	Slug               string      `json:"slug"`
	Custom             bool        `json:"custom"`
	Status             Status      `json:"status"`
	LocalPortHint      *int32      `json:"local_port_hint,omitempty"`
	LastConnectedAt    *time.Time  `json:"last_connected_at,omitempty"`
	LastDisconnectedAt *time.Time  `json:"last_disconnected_at,omitempty"`
}

type ReserveSlugRequest struct {
	Slug string `json:"slug"`
}

type Conn struct {
	Slug    string
	WS      *websocket.Conn
	Timeout time.Duration
	mu      sync.Mutex
	pending map[string]chan FrameResponse
	writeMu sync.Mutex
	closed  chan struct{}
}

type FrameRequest struct {
	ID      string              `json:"id" msgpack:"id"`
	Method  string              `json:"method" msgpack:"method"`
	Path    string              `json:"path" msgpack:"path"`
	Headers map[string][]string `json:"headers" msgpack:"headers"`
	Body    []byte              `json:"body" msgpack:"body"`
}

type FrameResponse struct {
	ID         string              `json:"id" msgpack:"id"`
	StatusCode int                 `json:"status_code" msgpack:"status_code"`
	Headers    map[string][]string `json:"headers" msgpack:"headers"`
	Body       []byte              `json:"body" msgpack:"body"`
	Error      string              `json:"error,omitempty" msgpack:"error,omitempty"`
}

type APIKeyVerifier interface {
	Verify(ctx context.Context, rawKey string) (repo.GetUserByIDRow, error)
}
