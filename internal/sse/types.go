package sse

import "github.com/jackc/pgx/v5/pgtype"

// Message is a single SSE event sent to a client.
type Message struct {
	Event string // "event" field in SSE spec (e.g. "webhook.captured")
	Data  []byte // JSON payload
}

// client is an active SSE connection.
type client struct {
	endpointID pgtype.UUID
	ch         chan Message
}
