package endpoint

import (
	"errors"
	"log/slog"
	"net/http"

	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/auth"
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

func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	user, ok := auth.UserFromContext(r.Context())
	if !ok {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	var req CreateEndpointRequest
	if err := pkgjson.Read(r, &req); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}

	ep, err := h.svc.Create(r.Context(), user.ID, user.Plan, req)
	if err != nil {
		if errors.Is(err, ErrNameRequired) {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		if errors.Is(err, ErrLimitReached) {
			http.Error(w, err.Error(), http.StatusForbidden)
			return
		}
		h.logger.Error("failed to create endpoint", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	pkgjson.Write(w, http.StatusCreated, ep)
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	user, ok := auth.UserFromContext(r.Context())
	if !ok {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	endpoints, err := h.svc.List(r.Context(), user.ID)
	if err != nil {
		h.logger.Error("failed to list endpoints", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	pkgjson.Write(w, http.StatusOK, endpoints)
}

func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	user, ok := auth.UserFromContext(r.Context())
	if !ok {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	idStr := chi.URLParam(r, "id")
	var endpointID pgtype.UUID
	if err := endpointID.Scan(idStr); err != nil {
		http.Error(w, "invalid endpoint ID", http.StatusBadRequest)
		return
	}

	ep, err := h.svc.Get(r.Context(), endpointID, user.ID)
	if err != nil {
		if errors.Is(err, ErrEndpointNotFound) {
			http.Error(w, "endpoint not found", http.StatusNotFound)
			return
		}
		h.logger.Error("failed to get endpoint", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	pkgjson.Write(w, http.StatusOK, ep)
}

func (h *Handler) Delete(w http.ResponseWriter, r *http.Request) {
	user, ok := auth.UserFromContext(r.Context())
	if !ok {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	idStr := chi.URLParam(r, "id")
	var endpointID pgtype.UUID
	if err := endpointID.Scan(idStr); err != nil {
		http.Error(w, "invalid endpoint ID", http.StatusBadRequest)
		return
	}

	if err := h.svc.Delete(r.Context(), endpointID, user.ID); err != nil {
		h.logger.Error("failed to delete endpoint", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}
