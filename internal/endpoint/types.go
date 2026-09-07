package endpoint

import (
	"time"

	"github.com/jackc/pgx/v5/pgtype"
)

type CreateEndpointRequest struct {
	Name string `json:"name"`
}

type EndpointResponse struct {
	ID        pgtype.UUID `json:"id"`
	Slug      string      `json:"slug"`
	Name      string      `json:"name"`
	CreatedAt time.Time   `json:"created_at"`
	UpdatedAt time.Time   `json:"updated_at"`
}
