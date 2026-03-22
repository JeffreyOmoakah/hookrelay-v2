package sse

import (
	"sync"

	"github.com/jackc/pgx/v5/pgtype"
)

// Broker is an in-process fan-out pub/sub for SSE events, keyed by endpoint ID.
type Broker struct {
	mu      sync.RWMutex
	clients map[pgtype.UUID]map[*client]struct{}
}

func NewBroker() *Broker {
	return &Broker{clients: make(map[pgtype.UUID]map[*client]struct{})}
}

// Subscribe registers a new SSE client for an endpoint.
// Returns the message channel and an unsubscribe function (call on disconnect).
func (b *Broker) Subscribe(endpointID pgtype.UUID) (<-chan Message, func()) {
	c := &client{endpointID: endpointID, ch: make(chan Message, 32)}

	b.mu.Lock()
	if b.clients[endpointID] == nil {
		b.clients[endpointID] = make(map[*client]struct{})
	}
	b.clients[endpointID][c] = struct{}{}
	b.mu.Unlock()

	unsub := func() {
		b.mu.Lock()
		delete(b.clients[endpointID], c)
		if len(b.clients[endpointID]) == 0 {
			delete(b.clients, endpointID)
		}
		close(c.ch)
		b.mu.Unlock()
	}
	return c.ch, unsub
}

// Publish sends a message to all active SSE clients subscribed to endpointID.
func (b *Broker) Publish(endpointID pgtype.UUID, event string, data []byte) {
	b.mu.RLock()
	defer b.mu.RUnlock()

	msg := Message{Event: event, Data: data}
	for c := range b.clients[endpointID] {
		select {
		case c.ch <- msg:
		default: // drop if client is slow — don't block the publisher
		}
	}
}
