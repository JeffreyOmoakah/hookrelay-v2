package auth

import (
	"context"
	"net/http"

	repo "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/adapters/postgresql/sqlc"
)

type contextKey string

const userContextKey contextKey = "user"

// Middleware is a standalone struct for auth middleware, decoupled from the handler.
type Middleware struct {
	svc Service
}

func NewMiddleware(svc Service) *Middleware {
	return &Middleware{svc: svc}
}

func (m *Middleware) RequireAuth(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// 1. Extract cookie
		cookie, err := r.Cookie("session_id")
		if err != nil {
			http.Error(w, "unauthorized", http.StatusUnauthorized)
			return
		}

		// 2. Validate session against Redis → returns full user from Postgres
		user, err := m.svc.ValidateSession(r.Context(), cookie.Value)
		if err != nil {
			// Clear the dead cookie on the client — SameSite mirrors
			// sameSiteMode in handler.go so the browser actually applies it.
			http.SetCookie(w, &http.Cookie{
				Name:     "session_id",
				Value:    "",
				HttpOnly: true,
				Secure:   r.TLS != nil,
				SameSite: sameSiteMode(r),
				Path:     "/",
				MaxAge:   -1,
			})
			http.Error(w, "unauthorized", http.StatusUnauthorized)
			return
		}

		// 3. Inject full user into context
		ctx := context.WithValue(r.Context(), userContextKey, user)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

// UserFromContext extracts the authenticated user from the request context.
func UserFromContext(ctx context.Context) (repo.GetUserByIDRow, bool) {
	user, ok := ctx.Value(userContextKey).(repo.GetUserByIDRow)
	return user, ok
}

// SetUserInContext injects a user into the context. Used by apikey middleware
// to produce the same context shape as session auth.
func SetUserInContext(ctx context.Context, user repo.GetUserByIDRow) context.Context {
	return context.WithValue(ctx, userContextKey, user)
}
