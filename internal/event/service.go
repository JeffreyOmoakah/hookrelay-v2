package event

import (
	"context"
	"encoding/json"
	"log/slog"

	repo "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/adapters/postgresql/sqlc"
	"github.com/jackc/pgx/v5/pgtype"
)

// Plan retention limits in days.
var planRetentionDays = map[string]int32{
	"free":    7,
	"builder": 30,
	"team":    90,
	"pro":     365,
}

type Service struct {
	repo   *repo.Queries
	logger *slog.Logger
}

func NewService(repo *repo.Queries, logger *slog.Logger) *Service {
	return &Service{repo: repo, logger: logger}
}

func (s *Service) List(ctx context.Context, endpointID pgtype.UUID, plan string, limit, offset int32) ([]EventResponse, error) {
	retention, ok := planRetentionDays[plan]
	if !ok {
		retention = 7
	}

	rows, err := s.repo.ListEventsByEndpointID(ctx, repo.ListEventsByEndpointIDParams{
		EndpointID: endpointID,
		Column2:    retention,
		Limit:      limit,
		Offset:     offset,
	})
	if err != nil {
		return nil, err
	}

	results := make([]EventResponse, 0, len(rows))
	for _, r := range rows {
		results = append(results, toEventResponseFromList(r))
	}
	return results, nil
}

func (s *Service) Get(ctx context.Context, eventID pgtype.UUID) (EventResponse, error) {
	row, err := s.repo.GetEventByID(ctx, eventID)
	if err != nil {
		return EventResponse{}, err
	}
	return toEventResponseFromGet(row), nil
}

func toEventResponseFromList(row repo.ListEventsByEndpointIDRow) EventResponse {
	e := EventResponse{
		ID:         row.ID,
		EndpointID: row.EndpointID,
		Method:     row.Method,
		SourceIP:   row.SourceIp,
		ReceivedAt: row.ReceivedAt.Time,
	}
	parseJSONBFields(&e, row.Headers, row.Body, row.RawBody)
	return e
}

func toEventResponseFromGet(row repo.GetEventByIDRow) EventResponse {
	e := EventResponse{
		ID:         row.ID,
		EndpointID: row.EndpointID,
		Method:     row.Method,
		SourceIP:   row.SourceIp,
		ReceivedAt: row.ReceivedAt.Time,
	}
	parseJSONBFields(&e, row.Headers, row.Body, row.RawBody)
	return e
}

func parseJSONBFields(e *EventResponse, headers []byte, body []byte, rawBody pgtype.Text) {
	var h map[string][]string
	if json.Unmarshal(headers, &h) == nil {
		e.Headers = h
	}
	if len(body) > 0 {
		var b map[string]any
		if json.Unmarshal(body, &b) == nil {
			e.Body = b
		}
	}
	if rawBody.Valid {
		e.RawBody = rawBody.String
	}
}
