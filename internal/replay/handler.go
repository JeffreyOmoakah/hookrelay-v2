package replay

import (
	"log/slog"
	"net/http"

	pkgjson "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/pkg/json"
	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

type Handler struct {
	svc    *Service
	logger *slog.Logger
}

func NewHandler(svc *Service, logger *slog.Logger) *Handler {
	return &Handler{svc: svc, logger: logger}
}

// Enqueue handles POST /api/v1/events/{id}/replay
func (h *Handler) Enqueue(w http.ResponseWriter, r *http.Request) {
	var eventID pgtype.UUID
	if err := eventID.Scan(chi.URLParam(r, "id")); err != nil {
		http.Error(w, "invalid event ID", http.StatusBadRequest)
		return
	}

	var req ReplayRequest
	if err := pkgjson.Read(r, &req); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}

	if req.TargetURL == "" {
		http.Error(w, "target_url is required", http.StatusBadRequest)
		return
	}

	result, err := h.svc.Enqueue(r.Context(), eventID, req)
	if err != nil {
		h.logger.Error("failed to enqueue replay", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	pkgjson.Write(w, http.StatusAccepted, result)
}

// ListByEvent handles GET /api/v1/events/{id}/replays
func (h *Handler) ListByEvent(w http.ResponseWriter, r *http.Request) {
	var eventID pgtype.UUID
	if err := eventID.Scan(chi.URLParam(r, "id")); err != nil {
		http.Error(w, "invalid event ID", http.StatusBadRequest)
		return
	}

	replays, err := h.svc.ListByEvent(r.Context(), eventID)
	if err != nil {
		h.logger.Error("failed to list replays", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	pkgjson.Write(w, http.StatusOK, replays)
}
