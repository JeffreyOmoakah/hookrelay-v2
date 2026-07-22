package tunnel

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"strings"
	"time"

	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/auth"
	pkgjson "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/pkg/json"
	"github.com/coder/websocket"
	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

type Handler struct {
	svc               Service
	registry          *Registry
	apiKeySvc         APIKeyVerifier
	logger            *slog.Logger
	heartbeatInterval time.Duration
	requestTimeout    time.Duration
}

func NewHandler(svc Service, registry *Registry, apiKeySvc APIKeyVerifier, logger *slog.Logger) *Handler {
	return &Handler{
		svc:               svc,
		registry:          registry,
		apiKeySvc:         apiKeySvc,
		logger:            logger,
		heartbeatInterval: 30 * time.Second,
		requestTimeout:    30 * time.Second,
	}
}

func (h *Handler) SetHeartbeatInterval(d time.Duration) {
	h.heartbeatInterval = d
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	user, ok := auth.UserFromContext(r.Context())
	if !ok {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	tunnels, err := h.svc.List(r.Context(), user.ID)
	if err != nil {
		h.logger.Error("failed to list tunnels", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	pkgjson.Write(w, http.StatusOK, tunnels)
}

func (h *Handler) Reserve(w http.ResponseWriter, r *http.Request) {
	user, ok := auth.UserFromContext(r.Context())
	if !ok {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	var req ReserveSlugRequest
	if err := pkgjson.Read(r, &req); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}

	tunnel, err := h.svc.ReserveCustom(r.Context(), user.ID, req.Slug, user.Plan)
	if err != nil {
		if errors.Is(err, ErrSlugRequired) {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		if errors.Is(err, ErrInvalidSlugFormat) {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		if errors.Is(err, ErrPaidPlanRequired) {
			http.Error(w, err.Error(), http.StatusPaymentRequired)
			return
		}
		if errors.Is(err, ErrSlugTaken) {
			http.Error(w, err.Error(), http.StatusConflict)
			return
		}
		h.logger.Error("failed to reserve tunnel", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	pkgjson.Write(w, http.StatusCreated, tunnel)
}

func (h *Handler) Delete(w http.ResponseWriter, r *http.Request) {
	user, ok := auth.UserFromContext(r.Context())
	if !ok {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	idStr := chi.URLParam(r, "id")
	var tunnelID pgtype.UUID
	if err := tunnelID.Scan(idStr); err != nil {
		http.Error(w, "invalid tunnel ID", http.StatusBadRequest)
		return
	}

	if err := h.svc.Revoke(r.Context(), tunnelID, user.ID); err != nil {
		h.logger.Error("failed to revoke tunnel", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) Connect(w http.ResponseWriter, r *http.Request) {
	token := extractBearerToken(r)
	if token == "" {
		http.Error(w, "API key required", http.StatusUnauthorized)
		return
	}

	user, err := h.apiKeySvc.Verify(r.Context(), token)
	if err != nil {
		http.Error(w, "invalid API key", http.StatusUnauthorized)
		return
	}

	tunnels, err := h.svc.List(r.Context(), user.ID)
	if err != nil {
		h.logger.Error("failed to list tunnels", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	var t Tunnel
	var found bool
	for _, tunnel := range tunnels {
		if tunnel.Custom {
			t = tunnel
			found = true
			break
		}
	}

	if !found {
		t, err = h.svc.CreateEphemeral(r.Context(), user.ID)
		if err != nil {
			h.logger.Error("failed to create ephemeral tunnel", "error", err)
			http.Error(w, "internal server error", http.StatusInternalServerError)
			return
		}
	}

	if _, ok := h.registry.Get(t.Slug); ok {
		http.Error(w, "tunnel already connected", http.StatusConflict)
		return
	}

	wsConn, err := websocket.Accept(w, r, &websocket.AcceptOptions{
		InsecureSkipVerify: true,
	})
	if err != nil {
		h.logger.Error("failed to upgrade websocket", "error", err)
		return
	}

	c := NewConn(t.Slug, wsConn, h.requestTimeout)
	h.registry.Register(t.Slug, c)

	if err := h.svc.MarkConnected(r.Context(), t.ID, 0); err != nil {
		h.logger.Error("failed to mark tunnel connected", "error", err)
	}

	h.logger.Info("tunnel connected", "slug", t.Slug, "user_id", user.ID)

	go h.handleWSConnection(context.Background(), c, t.ID)
}

func (h *Handler) handleWSConnection(ctx context.Context, c *Conn, tunnelID pgtype.UUID) {
	done := make(chan struct{})

	go func() {
		defer close(done)
		for {
			_, data, err := c.WS.Read(ctx)
			if err != nil {
				return
			}
			resp, err := DecodeFrameResponse(data)
			if err != nil {
				h.logger.Error("failed to decode frame response", "error", err, "slug", c.Slug)
				continue
			}
			c.HandleResponse(resp)
		}
	}()

	ticker := time.NewTicker(h.heartbeatInterval)
	defer ticker.Stop()

	for {
		select {
		case <-done:
			h.cleanup(c, tunnelID)
			return
		case <-ticker.C:
			pingCtx, cancel := context.WithTimeout(ctx, h.heartbeatInterval)
			err := c.WS.Ping(pingCtx)
			cancel()
			if err != nil {
				c.WS.Close(websocket.StatusPolicyViolation, "heartbeat timeout")
				h.cleanup(c, tunnelID)
				return
			}
		}
	}
}

func (h *Handler) cleanup(c *Conn, tunnelID pgtype.UUID) {
	c.Close()
	c.WS.Close(websocket.StatusNormalClosure, "")
	h.registry.Unregister(c.Slug)
	if err := h.svc.MarkDisconnected(context.Background(), tunnelID); err != nil {
		h.logger.Error("failed to mark tunnel disconnected", "error", err)
	}
	h.logger.Info("tunnel disconnected", "slug", c.Slug)
}

func extractBearerToken(r *http.Request) string {
	h := r.Header.Get("Authorization")
	if strings.HasPrefix(h, "Bearer ") {
		return strings.TrimPrefix(h, "Bearer ")
	}
	return ""
}
