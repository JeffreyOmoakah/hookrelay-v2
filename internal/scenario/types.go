package scenario

import (
	"time"

	"github.com/jackc/pgx/v5/pgtype"
)

type CreateScenarioRequest struct {
	EndpointID  string         `json:"endpoint_id"`
	Name        string         `json:"name"`
	Description string         `json:"description,omitempty"`
	Payload     map[string]any `json:"payload"`
	Headers     map[string]any `json:"headers,omitempty"`
}

type RunScenarioRequest struct {
	TargetURL string `json:"target_url"`
}

type ScenarioResponse struct {
	ID          pgtype.UUID `json:"id"`
	EndpointID  pgtype.UUID `json:"endpoint_id"`
	Name        string      `json:"name"`
	Description string      `json:"description,omitempty"`
	Payload     any         `json:"payload"`
	Headers     any         `json:"headers,omitempty"`
	CreatedAt   time.Time   `json:"created_at"`
}

type ScenarioRunResult struct {
	ScenarioID pgtype.UUID `json:"scenario_id"`
	Name       string      `json:"name"`
	StatusCode int         `json:"status_code"`
	DurationMs int         `json:"duration_ms"`
	Passed     bool        `json:"passed"`
	Error      string      `json:"error,omitempty"`
}

type BulkRunSummary struct {
	Total  int `json:"total"`
	Passed int `json:"passed"`
	Failed int `json:"failed"`
}

type BulkRunResult struct {
	EndpointID  pgtype.UUID         `json:"endpoint_id"`
	TargetURL   string              `json:"target_url"`
	StartedAt   time.Time           `json:"started_at"`
	CompletedAt time.Time           `json:"completed_at"`
	Summary     BulkRunSummary      `json:"summary"`
	Results     []ScenarioRunResult `json:"results"`
}
