package tunnel

import (
	"time"

	"github.com/jackc/pgx/v5/pgtype"
)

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
	Slug string
}
