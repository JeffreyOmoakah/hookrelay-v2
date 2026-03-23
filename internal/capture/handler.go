package capture

import (
	"errors"
	"log/slog"
	"net/http"

	"github.com/go-chi/chi/v5"
)

type Handler struct {
	svc    *Service
	logger *slog.Logger
}

func NewHandler(svc *Service, logger *slog.Logger) *Handler {
	return &Handler{svc: svc, logger: logger}
}

// Capture handles POST /hooks/{slug}
// Always returns 200 to the webhook sender, except 404 for unknown slugs.
func (h *Handler) Capture(w http.ResponseWriter, r *http.Request) {
	slug := chi.URLParam(r, "slug")

	_, err := h.svc.Capture(r.Context(), slug, r)
	if err != nil {
		if errors.Is(err, ErrEndpointNotFound) {
			http.Error(w, "endpoint not found", http.StatusNotFound)
			return
		}
		if errors.Is(err, ErrBodyTooLarge) {
			http.Error(w, "request body too large", http.StatusRequestEntityTooLarge)
			return
		}
		if errors.Is(err, ErrQuotaExceeded) {
			http.Error(w, "monthly event quota exceeded", http.StatusTooManyRequests)
			return
		}
		// For all other errors: still return 200 to sender, log internally
		h.logger.Error("capture failed", "slug", slug, "error", err)
	}

	w.WriteHeader(http.StatusOK)
}
