package scenario

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
	"time"

	repo "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/adapters/postgresql/sqlc"
	"github.com/jackc/pgx/v5/pgtype"
)

var (
	ErrNameRequired    = errors.New("scenario name is required")
	ErrPayloadRequired = errors.New("scenario payload is required")
	ErrTargetRequired  = errors.New("target_url is required")
)

type Service struct {
	repo   *repo.Queries
	logger *slog.Logger
}

func NewService(repo *repo.Queries, logger *slog.Logger) *Service {
	return &Service{repo: repo, logger: logger}
}

func (s *Service) Create(ctx context.Context, req CreateScenarioRequest) (ScenarioResponse, error) {
	if req.Name == "" {
		return ScenarioResponse{}, ErrNameRequired
	}
	if req.Payload == nil {
		return ScenarioResponse{}, ErrPayloadRequired
	}

	var endpointID pgtype.UUID
	if err := endpointID.Scan(req.EndpointID); err != nil {
		return ScenarioResponse{}, errors.New("invalid endpoint_id")
	}

	payloadBytes, _ := json.Marshal(req.Payload)
	// scenarios.headers is NOT NULL in the schema — default to an empty JSON
	// object when the client omits optional headers.
	headersBytes := []byte("{}")
	if req.Headers != nil {
		headersBytes, _ = json.Marshal(req.Headers)
	}

	row, err := s.repo.CreateScenario(ctx, repo.CreateScenarioParams{
		EndpointID:  endpointID,
		Name:        req.Name,
		Description: req.Description,
		Payload:     payloadBytes,
		Headers:     headersBytes,
	})
	if err != nil {
		return ScenarioResponse{}, err
	}

	return toScenarioResponse(row), nil
}

func (s *Service) ListByEndpoint(ctx context.Context, endpointID pgtype.UUID) ([]ScenarioResponse, error) {
	rows, err := s.repo.ListScenariosByEndpointID(ctx, endpointID)
	if err != nil {
		return nil, err
	}

	results := make([]ScenarioResponse, 0, len(rows))
	for _, r := range rows {
		resp := ScenarioResponse{
			ID:          r.ID,
			EndpointID:  r.EndpointID,
			Name:        r.Name,
			Description: r.Description,
			CreatedAt:   r.CreatedAt.Time,
		}
		unmarshalJSONB(&resp.Payload, r.Payload)
		unmarshalJSONB(&resp.Headers, r.Headers)
		results = append(results, resp)
	}
	return results, nil
}

func (s *Service) Delete(ctx context.Context, scenarioID, endpointID pgtype.UUID) error {
	return s.repo.DeleteScenario(ctx, repo.DeleteScenarioParams{
		ID:         scenarioID,
		EndpointID: endpointID,
	})
}

func (s *Service) Run(ctx context.Context, scenarioID pgtype.UUID, req RunScenarioRequest) (ScenarioRunResult, error) {
	if req.TargetURL == "" {
		return ScenarioRunResult{}, ErrTargetRequired
	}

	sc, err := s.repo.GetScenarioByID(ctx, scenarioID)
	if err != nil {
		return ScenarioRunResult{}, errors.New("scenario not found")
	}

	return s.runOne(ctx, sc.ID, sc.Name, sc.Payload, sc.Headers, req.TargetURL), nil
}

func (s *Service) RunAll(ctx context.Context, endpointID pgtype.UUID, req RunScenarioRequest) (BulkRunResult, error) {
	if req.TargetURL == "" {
		return BulkRunResult{}, ErrTargetRequired
	}

	scenarios, err := s.repo.ListScenariosByEndpointID(ctx, endpointID)
	if err != nil {
		return BulkRunResult{}, err
	}

	startedAt := time.Now()
	results := make([]ScenarioRunResult, 0, len(scenarios))

	for _, sc := range scenarios {
		result := s.runOne(ctx, sc.ID, sc.Name, sc.Payload, sc.Headers, req.TargetURL)
		results = append(results, result)
	}

	passed := 0
	for _, r := range results {
		if r.Passed {
			passed++
		}
	}

	return BulkRunResult{
		EndpointID:  endpointID,
		TargetURL:   req.TargetURL,
		StartedAt:   startedAt,
		CompletedAt: time.Now(),
		Summary: BulkRunSummary{
			Total:  len(results),
			Passed: passed,
			Failed: len(results) - passed,
		},
		Results: results,
	}, nil
}

func (s *Service) runOne(ctx context.Context, scenarioID pgtype.UUID, name string, payload, headers []byte, targetURL string) ScenarioRunResult {
	result := ScenarioRunResult{
		ScenarioID: scenarioID,
		Name:       name,
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, targetURL, bytes.NewReader(payload))
	if err != nil {
		result.Error = err.Error()
		return result
	}

	// Set content type default
	req.Header.Set("Content-Type", "application/json")

	// Apply scenario override headers
	if len(headers) > 0 {
		var h map[string]string
		if json.Unmarshal(headers, &h) == nil {
			for k, v := range h {
				req.Header.Set(k, v)
			}
		}
	}

	client := &http.Client{Timeout: 10 * time.Second}
	start := time.Now()
	resp, err := client.Do(req)
	result.DurationMs = int(time.Since(start).Milliseconds())

	if err != nil {
		result.Error = err.Error()
		return result
	}
	defer resp.Body.Close()

	result.StatusCode = resp.StatusCode
	result.Passed = resp.StatusCode >= 200 && resp.StatusCode < 300

	return result
}

func toScenarioResponse(row repo.Scenario) ScenarioResponse {
	resp := ScenarioResponse{
		ID:          row.ID,
		EndpointID:  row.EndpointID,
		Name:        row.Name,
		Description: row.Description,
		CreatedAt:   row.CreatedAt.Time,
	}
	unmarshalJSONB(&resp.Payload, row.Payload)
	unmarshalJSONB(&resp.Headers, row.Headers)
	return resp
}

func unmarshalJSONB(dst *any, src []byte) {
	if len(src) > 0 {
		var v any
		if json.Unmarshal(src, &v) == nil {
			*dst = v
		}
	}
}
