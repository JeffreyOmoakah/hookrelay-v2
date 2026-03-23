package sse

import (
	"fmt"
	"log/slog"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

type Handler struct {
	broker *Broker
	logger *slog.Logger
}

func NewHandler(broker *Broker, logger *slog.Logger) *Handler {
	return &Handler{broker: broker, logger: logger}
}

// Stream handles GET /api/v1/endpoints/{id}/stream
func (h *Handler) Stream(w http.ResponseWriter, r *http.Request) {
	idStr := chi.URLParam(r, "id")
	var endpointID pgtype.UUID
	if err := endpointID.Scan(idStr); err != nil {
		http.Error(w, "invalid endpoint ID", http.StatusBadRequest)
		return
	}

	flusher, ok := w.(http.Flusher)
	if !ok {
		http.Error(w, "streaming not supported", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")
	w.Header().Set("X-Accel-Buffering", "no") // disable nginx/proxy buffering

	// Flush headers immediately so the client knows the stream is open
	flusher.Flush()

	ch, unsub := h.broker.Subscribe(endpointID)
	defer unsub()

	// Heartbeat every 15s to keep connection alive through proxies
	ticker := time.NewTicker(15 * time.Second)
	defer ticker.Stop()

	for {
		select {
		case msg, ok := <-ch:
			if !ok {
				return
			}
			fmt.Fprintf(w, "event: %s\ndata: %s\n\n", msg.Event, msg.Data)
			flusher.Flush()
		case <-ticker.C:
			fmt.Fprintf(w, ": heartbeat\n\n")
			flusher.Flush()
		case <-r.Context().Done():
			return
		}
	}
}
