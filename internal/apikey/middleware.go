package apikey

import (
	"net/http"
	"strings"

	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/auth"
)

type Middleware struct {
	svc    *Service
	authMW *auth.Middleware
}

func NewMiddleware(svc *Service, authMW *auth.Middleware) *Middleware {
	return &Middleware{svc: svc, authMW: authMW}
}

// APIKeyAuth authenticates requests via "Authorization: Bearer hr_live_..." header.
func (m *Middleware) APIKeyAuth(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		raw := extractBearerToken(r)
		if raw == "" {
			http.Error(w, "API key required", http.StatusUnauthorized)
			return
		}

		user, err := m.svc.Verify(r.Context(), raw)
		if err != nil {
			http.Error(w, "invalid API key", http.StatusUnauthorized)
			return
		}

		ctx := auth.SetUserInContext(r.Context(), user)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

// EitherAuth tries session cookie first, then API key. 401 only if both fail.
func (m *Middleware) EitherAuth(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Try session cookie first
		if cookie, err := r.Cookie("session_id"); err == nil && cookie.Value != "" {
			// Delegate to session auth middleware — it sets context on success
			m.authMW.RequireAuth(next).ServeHTTP(w, r)
			return
		}

		// Try API key
		raw := extractBearerToken(r)
		if raw != "" {
			user, err := m.svc.Verify(r.Context(), raw)
			if err == nil {
				ctx := auth.SetUserInContext(r.Context(), user)
				next.ServeHTTP(w, r.WithContext(ctx))
				return
			}
		}

		http.Error(w, "authentication required", http.StatusUnauthorized)
	})
}

func extractBearerToken(r *http.Request) string {
	h := r.Header.Get("Authorization")
	if strings.HasPrefix(h, "Bearer ") {
		return strings.TrimPrefix(h, "Bearer ")
	}
	return ""
}
