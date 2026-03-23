package apikey

import (
	"time"

	"github.com/jackc/pgx/v5/pgtype"
)

type CreateKeyRequest struct {
	Name string `json:"name"`
}

// CreateKeyResponse includes the raw key — shown only once at creation.
type CreateKeyResponse struct {
	ID        pgtype.UUID `json:"id"`
	Name      string      `json:"name"`
	RawKey    string      `json:"key"`
	Prefix    string      `json:"prefix"`
	CreatedAt time.Time   `json:"created_at"`
}

type APIKeyListItem struct {
	ID        pgtype.UUID `json:"id"`
	Name      string      `json:"name"`
	Prefix    string      `json:"prefix"`
	LastUsed  *time.Time  `json:"last_used,omitempty"`
	CreatedAt time.Time   `json:"created_at"`
}
