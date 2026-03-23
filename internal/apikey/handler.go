package apikey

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

// Create handles POST /api/v1/keys
func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	user, ok := auth.UserFromContext(r.Context())
	if !ok {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	var req CreateKeyRequest
	if err := pkgjson.Read(r, &req); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}

	key, err := h.svc.Create(r.Context(), user.ID, req)
	if err != nil {
		if errors.Is(err, ErrNameRequired) {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		h.logger.Error("failed to create API key", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	pkgjson.Write(w, http.StatusCreated, key)
}

// List handles GET /api/v1/keys
func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	user, ok := auth.UserFromContext(r.Context())
	if !ok {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	keys, err := h.svc.List(r.Context(), user.ID)
	if err != nil {
		h.logger.Error("failed to list API keys", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	pkgjson.Write(w, http.StatusOK, keys)
}

// Revoke handles DELETE /api/v1/keys/{id}
func (h *Handler) Revoke(w http.ResponseWriter, r *http.Request) {
	user, ok := auth.UserFromContext(r.Context())
	if !ok {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	var keyID pgtype.UUID
	if err := keyID.Scan(chi.URLParam(r, "id")); err != nil {
		http.Error(w, "invalid key ID", http.StatusBadRequest)
		return
	}

	if err := h.svc.Revoke(r.Context(), keyID, user.ID); err != nil {
		h.logger.Error("failed to revoke API key", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}
