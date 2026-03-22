package event

import (
	"time"

	"github.com/jackc/pgx/v5/pgtype"
)

// EventResponse is the API response shape for a single event.
type EventResponse struct {
	ID         pgtype.UUID `json:"id"`
	EndpointID pgtype.UUID `json:"endpoint_id"`
	Method     string      `json:"method"`
	Headers    any         `json:"headers"`
	Body       any         `json:"body,omitempty"`
	RawBody    string      `json:"raw_body"`
	SourceIP   string      `json:"source_ip"`
	ReceivedAt time.Time   `json:"received_at"`
}
