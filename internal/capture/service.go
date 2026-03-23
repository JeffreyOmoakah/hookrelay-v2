package capture

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"strings"

	repo "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/adapters/postgresql/sqlc"
	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/billing"
	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/sse"
	"github.com/jackc/pgx/v5/pgtype"
)

var (
	ErrEndpointNotFound = errors.New("endpoint not found")
	ErrBodyTooLarge     = errors.New("request body exceeds 1MB limit")
	ErrQuotaExceeded    = errors.New("monthly event quota exceeded for your plan")
)

const maxBodySize = 1 << 20 // 1MB

type Service struct {
	repo   *repo.Queries
	broker *sse.Broker
	logger *slog.Logger
}

func NewService(repo *repo.Queries, broker *sse.Broker, logger *slog.Logger) *Service {
	return &Service{repo: repo, broker: broker, logger: logger}
}

func (s *Service) Capture(ctx context.Context, slug string, r *http.Request) (*CapturedEvent, error) {
	// 1. Look up endpoint by slug
	endpoint, err := s.repo.GetEndpointBySlug(ctx, slug)
	if err != nil {
		return nil, ErrEndpointNotFound
	}

	// 1b. Enforce events-per-month quota
	user, err := s.repo.GetUserByID(ctx, endpoint.UserID)
	if err == nil {
		limits := billing.GetLimits(user.Plan)
		if limits.EventsPerMonth != -1 {
			count, err := s.repo.CountEventsThisMonthByUserID(ctx, endpoint.UserID)
			if err == nil && int(count) >= limits.EventsPerMonth {
				return nil, ErrQuotaExceeded
			}
		}
	}

	// 2. Read body with 1MB hard limit
	raw, err := io.ReadAll(io.LimitReader(r.Body, maxBodySize+1))
	if err != nil {
		return nil, err
	}
	if len(raw) > maxBodySize {
		return nil, ErrBodyTooLarge
	}

	// 3. Attempt JSON parse only if Content-Type is application/json
	var parsedBody []byte // JSONB — nil if not valid JSON
	if isJSON(r) {
		var tmp map[string]any
		if json.Unmarshal(raw, &tmp) == nil {
			parsedBody, _ = json.Marshal(tmp)
		}
	}

	// 4. Marshal headers for JSONB storage
	headersJSON, _ := json.Marshal(r.Header)

	// 5. Persist to PostgreSQL events table
	var bodyJSON json.RawMessage
	if parsedBody != nil {
    bodyJSON = json.RawMessage(parsedBody)
}

	row, err := s.repo.InsertEvent(ctx, repo.InsertEventParams{
		EndpointID: endpoint.ID,
		Method:     r.Method,
		Headers:    json.RawMessage(headersJSON), // ← wrap
		Body:       bodyJSON,                      // ← wrap, nil-safe
		RawBody:    pgtype.Text{String: string(raw), Valid: true},
		SourceIp:   realIP(r),
	})
	if err != nil {
		return nil, err
	}

	event := toCapturedEvent(row)

	// 6. Publish to SSE broker
	eventJSON, _ := json.Marshal(event)
	s.broker.Publish(endpoint.ID, "webhook.captured", eventJSON)

	return event, nil
}

func isJSON(r *http.Request) bool {
	ct := r.Header.Get("Content-Type")
	return strings.Contains(ct, "application/json")
}

func realIP(r *http.Request) string {
	if xff := r.Header.Get("X-Forwarded-For"); xff != "" {
		parts := strings.SplitN(xff, ",", 2)
		return strings.TrimSpace(parts[0])
	}
	if xri := r.Header.Get("X-Real-IP"); xri != "" {
		return xri
	}
	return r.RemoteAddr
}

func toCapturedEvent(row repo.Event) *CapturedEvent {
	event := &CapturedEvent{
		ID:         row.ID,
		EndpointID: row.EndpointID,
		Method:     row.Method,
		SourceIP:   row.SourceIp,
		ReceivedAt: row.ReceivedAt.Time,
	}

	// Unmarshal headers JSONB back to a map for the response
	var headers map[string][]string
	if json.Unmarshal(row.Headers, &headers) == nil {
		event.Headers = headers
	}

	// Unmarshal body JSONB if present
	if len(row.Body) > 0 {
		var body map[string]any
		if json.Unmarshal(row.Body, &body) == nil {
			event.Body = body
		}
	}

	if row.RawBody.Valid {
		event.RawBody = row.RawBody.String
	}

	return event
}
