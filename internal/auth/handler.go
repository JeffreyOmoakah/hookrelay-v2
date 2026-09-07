package auth

import (
	"log/slog"
	"net/http"

	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/pkg/json"
)

type handler struct {
	service Service
	logger  *slog.Logger
}

func NewHandler(service Service, logger *slog.Logger) *handler {
	return &handler{
		service: service,
		logger:  logger,
	}
}

func (h *handler) Signup(w http.ResponseWriter, r *http.Request) {
	var tempSignupReq createSignupReq
	if err := json.Read(r, &tempSignupReq); err != nil {
		h.logger.Error("failed to read signup body", "error", err)
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	sessionID, newUser, err := h.service.Signup(r.Context(), tempSignupReq)
	if err != nil {
		if err == ErrCredentialsRequired {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		h.logger.Error("signup failed", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	setSessionCookie(w, r, sessionID)

	json.Write(w, http.StatusCreated, map[string]any{
		"id":         newUser.ID,
		"name":       newUser.Name,
		"email":      newUser.Email,
		"plan":       newUser.Plan,
		"created_at": newUser.CreatedAt,
	})
}

func isSecure(r *http.Request) bool {
	if r.TLS != nil {
		return true
	}
	return r.Header.Get("X-Forwarded-Proto") == "https"
}

// sameSiteMode returns the correct SameSite attribute for the session cookie.
// Browsers reject SameSite=None cookies without the Secure flag, which would
// silently break sessions when the backend is served over plain HTTP (local
// development). In that case fall back to Lax — all browser API traffic goes
// through the same-origin Next.js proxy, and localhost↔localhost SSE counts
// as same-site, so cross-site sending is not required.
func sameSiteMode(r *http.Request) http.SameSite {
	if isSecure(r) {
		return http.SameSiteNoneMode
	}
	return http.SameSiteLaxMode
}

func setSessionCookie(w http.ResponseWriter, r *http.Request, sessionID string) {
	http.SetCookie(w, &http.Cookie{
		Name:     "session_id",
		Value:    sessionID,
		HttpOnly: true,
		Secure:   isSecure(r),
		SameSite: sameSiteMode(r),
		Path:     "/",
		MaxAge:   int(sessionTTL.Seconds()),
	})
}

func (h *handler) Login(w http.ResponseWriter, r *http.Request) {
	var req loginReq
	if err := json.Read(r, &req); err != nil {
		h.logger.Error("failed to read login body", "error", err)
		http.Error(w, "invalid request", http.StatusBadRequest)
		return
	}

	sessionID, err := h.service.Login(r.Context(), req)
	if err != nil {
		h.logger.Warn("login attempt failed", "email", req.Email, "error", err)
		http.Error(w, "invalid email or password", http.StatusUnauthorized)
		return
	}

	setSessionCookie(w, r, sessionID)

	json.Write(w, http.StatusOK, map[string]string{
		"message": "login successful",
	})
}

func (h *handler) Logout(w http.ResponseWriter, r *http.Request) {
	// 1. Extract the cookie
	cookie, err := r.Cookie("session_id")
	if err != nil {
		http.Error(w, "no active session", http.StatusUnauthorized)
		return
	}

	// 2. Delete from Redis via service
	if err := h.service.Logout(r.Context(), cookie.Value); err != nil {
		h.logger.Error("logout failed", "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     "session_id",
		Value:    "",
		HttpOnly: true,
		Secure:   isSecure(r),
		SameSite: sameSiteMode(r),
		Path:     "/",
		MaxAge:   -1,
	})

	json.Write(w, http.StatusOK, map[string]string{
		"message": "logged out",
	})
}

func (h *handler) GetMe(w http.ResponseWriter, r *http.Request) {
	user, ok := UserFromContext(r.Context())
	if !ok {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	json.Write(w, http.StatusOK, map[string]any{
		"id":    user.ID,
		"name":  user.Name,
		"email": user.Email,
		"plan":  user.Plan,
	})
}
