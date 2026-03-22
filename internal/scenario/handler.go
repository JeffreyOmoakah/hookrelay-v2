package scenario

import (
	"errors"
	"log/slog"
	"net/http"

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

// Create handles POST /api/v1/scenarios
func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	var req CreateScenarioRequest
	if err := pkgjson.Read(r, &req); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}

	sc, err := h.svc.Create(r.Context(), req)
	if err != nil {
		if errors.Is(err, ErrNameRequired) || errors.Is(err, ErrPayloadRequired) {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		h.logger.Error("failed to create scenario", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	pkgjson.Write(w, http.StatusCreated, sc)
}

// ListByEndpoint handles GET /api/v1/endpoints/{id}/scenarios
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

	scenarios, err := h.svc.ListByEndpoint(r.Context(), endpointID)
	if err != nil {
		h.logger.Error("failed to list scenarios", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	pkgjson.Write(w, http.StatusOK, scenarios)
}

// Delete handles DELETE /api/v1/scenarios/{id}
func (h *Handler) Delete(w http.ResponseWriter, r *http.Request) {
	var scenarioID pgtype.UUID
	if err := scenarioID.Scan(chi.URLParam(r, "id")); err != nil {
		http.Error(w, "invalid scenario ID", http.StatusBadRequest)
		return
	}

	// Load scenario to get its endpoint_id for the delete query
	sc, err := h.repo.GetScenarioByID(r.Context(), scenarioID)
	if err != nil {
		http.Error(w, "scenario not found", http.StatusNotFound)
		return
	}

	if err := h.svc.Delete(r.Context(), scenarioID, sc.EndpointID); err != nil {
		h.logger.Error("failed to delete scenario", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

// Run handles POST /api/v1/scenarios/{id}/run
func (h *Handler) Run(w http.ResponseWriter, r *http.Request) {
	var scenarioID pgtype.UUID
	if err := scenarioID.Scan(chi.URLParam(r, "id")); err != nil {
		http.Error(w, "invalid scenario ID", http.StatusBadRequest)
		return
	}

	var req RunScenarioRequest
	if err := pkgjson.Read(r, &req); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}

	result, err := h.svc.Run(r.Context(), scenarioID, req)
	if err != nil {
		if errors.Is(err, ErrTargetRequired) {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		http.Error(w, err.Error(), http.StatusNotFound)
		return
	}

	pkgjson.Write(w, http.StatusOK, result)
}

// RunAll handles POST /api/v1/endpoints/{id}/run-all
func (h *Handler) RunAll(w http.ResponseWriter, r *http.Request) {
	var endpointID pgtype.UUID
	if err := endpointID.Scan(chi.URLParam(r, "id")); err != nil {
		http.Error(w, "invalid endpoint ID", http.StatusBadRequest)
		return
	}

	var req RunScenarioRequest
	if err := pkgjson.Read(r, &req); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}

	result, err := h.svc.RunAll(r.Context(), endpointID, req)
	if err != nil {
		if errors.Is(err, ErrTargetRequired) {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		h.logger.Error("failed to run all scenarios", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	pkgjson.Write(w, http.StatusOK, result)
}
