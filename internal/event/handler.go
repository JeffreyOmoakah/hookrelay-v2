package event

import (
	"log/slog"
	"net/http"
	"strconv"

	repo "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/adapters/postgresql/sqlc"
	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/auth"
	pkgjson "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/pkg/json"
	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

type Handler struct {
	svc    *Service
	repo   *repo.Queries
	logger *slog.Logger
}

func NewHandler(svc *Service, repo *repo.Queries, logger *slog.Logger) *Handler {
	return &Handler{svc: svc, repo: repo, logger: logger}
}

// ListByEndpoint handles GET /api/v1/endpoints/{id}/events
func (h *Handler) ListByEndpoint(w http.ResponseWriter, r *http.Request) {
	user, ok := auth.UserFromContext(r.Context())
	if !ok {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	var endpointID pgtype.UUID
	if err := endpointID.Scan(chi.URLParam(r, "id")); err != nil {
		http.Error(w, "invalid endpoint ID", http.StatusBadRequest)
		return
	}

	// Verify ownership
	_, err := h.repo.GetEndpointByIDAndUserID(r.Context(), repo.GetEndpointByIDAndUserIDParams{
		ID:     endpointID,
		UserID: user.ID,
	})
	if err != nil {
		http.Error(w, "endpoint not found", http.StatusNotFound)
		return
	}

	limit := int32(50)
	offset := int32(0)
	if v := r.URL.Query().Get("limit"); v != "" {
		if n, err := strconv.Atoi(v); err == nil && n > 0 && n <= 100 {
			limit = int32(n)
		}
	}
	if v := r.URL.Query().Get("offset"); v != "" {
		if n, err := strconv.Atoi(v); err == nil && n >= 0 {
			offset = int32(n)
		}
	}

	events, err := h.svc.List(r.Context(), endpointID, user.Plan, limit, offset)
	if err != nil {
		h.logger.Error("failed to list events", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	pkgjson.Write(w, http.StatusOK, events)
}

// Get handles GET /api/v1/events/{id}
func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	var eventID pgtype.UUID
	if err := eventID.Scan(chi.URLParam(r, "id")); err != nil {
		http.Error(w, "invalid event ID", http.StatusBadRequest)
		return
	}

	event, err := h.svc.Get(r.Context(), eventID)
	if err != nil {
		http.Error(w, "event not found", http.StatusNotFound)
		return
	}

	pkgjson.Write(w, http.StatusOK, event)
}

func queryInt(r *http.Request, key string, fallback int) int {
	v := r.URL.Query().Get(key)
	if v == "" {
		return fallback
	}
	n, err := strconv.Atoi(v)
	if err != nil {
		return fallback
	}
	return n
}
