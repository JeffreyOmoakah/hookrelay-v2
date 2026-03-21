package replay

import (
	"time"

	"github.com/jackc/pgx/v5/pgtype"
)

// ReplayRequest is the body for POST /api/v1/events/{id}/replay.
type ReplayRequest struct {
	TargetURL    string         `json:"target_url"`
	ModifiedBody map[string]any `json:"modified_body,omitempty"` // nil = use original
}

// ReplayResponse is the API response shape.
type ReplayResponse struct {
	ID           pgtype.UUID `json:"id"`
	EventID      pgtype.UUID `json:"event_id"`
	TargetURL    string      `json:"target_url"`
	Status       string      `json:"status"`
	StatusCode   *int32      `json:"status_code,omitempty"`
	ResponseBody string      `json:"response_body,omitempty"`
	DurationMs   *int32      `json:"duration_ms,omitempty"`
	Error        string      `json:"error,omitempty"`
	CreatedAt    time.Time   `json:"created_at"`
}

// JobPayload is serialised into the Asynq task.
type JobPayload struct {
	ReplayID pgtype.UUID `json:"replay_id"`
	EventID  pgtype.UUID `json:"event_id"`
}

const TaskExecuteReplay = "replay:execute"
