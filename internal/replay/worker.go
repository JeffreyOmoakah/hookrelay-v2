package replay

import (
	"context"
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"strings"
	"time"

	repo "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/adapters/postgresql/sqlc"
	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/sse"
	"github.com/hibiken/asynq"
	"github.com/jackc/pgx/v5/pgtype"
)

type Worker struct {
	repo   *repo.Queries
	broker *sse.Broker
	logger *slog.Logger
}

func NewWorker(repo *repo.Queries, broker *sse.Broker, logger *slog.Logger) *Worker {
	return &Worker{repo: repo, broker: broker, logger: logger}
}

// ExecuteReplay is the Asynq task handler for "replay:execute".
func (w *Worker) ExecuteReplay(ctx context.Context, task *asynq.Task) error {
	var payload JobPayload
	if err := json.Unmarshal(task.Payload(), &payload); err != nil {
		return err
	}

	// 1. Load replay row + original event from DB
	replayRow, err := w.repo.GetReplayByID(ctx, payload.ReplayID)
	if err != nil {
		w.logger.Error("worker: replay not found", "replay_id", payload.ReplayID, "error", err)
		return err
	}

	eventRow, err := w.repo.GetEventByID(ctx, payload.EventID)
	if err != nil {
		w.logger.Error("worker: event not found", "event_id", payload.EventID, "error", err)
		return err
	}

	// 2. Determine body: modified_body takes precedence over original raw_body
	var body string
	if len(replayRow.ModifiedBody) > 0 {
		body = string(replayRow.ModifiedBody)
	} else if eventRow.RawBody.Valid {
		body = eventRow.RawBody.String
	}

	// 3. Build HTTP request — reuse original headers
	req, err := http.NewRequestWithContext(ctx, eventRow.Method, replayRow.TargetUrl, strings.NewReader(body))
	if err != nil {
		w.updateError(ctx, payload.ReplayID, "failed", err.Error(), 0, eventRow.EndpointID)
		return nil // don't retry on bad request construction
	}

	var originalHeaders map[string][]string
	if json.Unmarshal(eventRow.Headers, &originalHeaders) == nil {
		for k, vals := range originalHeaders {
			for _, v := range vals {
				req.Header.Add(k, v)
			}
		}
	}

	// 4. Fire request with 10s timeout
	client := &http.Client{Timeout: 10 * time.Second}
	start := time.Now()
	resp, err := client.Do(req)
	durationMs := int32(time.Since(start).Milliseconds())

	// 5. Update replay record with result
	if err != nil {
		status := "failed"
		if ctx.Err() != nil {
			status = "timeout"
		}
		w.updateError(ctx, payload.ReplayID, status, err.Error(), durationMs, eventRow.EndpointID)
		return nil
	}
	defer resp.Body.Close()

	respBody, _ := io.ReadAll(io.LimitReader(resp.Body, 1<<16)) // 64KB max

	if resp.StatusCode >= 200 && resp.StatusCode < 300 {
		w.repo.UpdateReplaySuccess(ctx, repo.UpdateReplaySuccessParams{
			ID:           payload.ReplayID,
			StatusCode:   pgtype.Int4{Int32: int32(resp.StatusCode), Valid: true},
			ResponseBody: pgtype.Text{String: string(respBody), Valid: true},
			DurationMs:   pgtype.Int4{Int32: durationMs, Valid: true},
		})
	} else {
		w.repo.UpdateReplayFailed(ctx, repo.UpdateReplayFailedParams{
			ID:           payload.ReplayID,
			StatusCode:   pgtype.Int4{Int32: int32(resp.StatusCode), Valid: true},
			ResponseBody: pgtype.Text{String: string(respBody), Valid: true},
			DurationMs:   pgtype.Int4{Int32: durationMs, Valid: true},
		})
	}

	// 6. Publish result to SSE
	w.publishResult(ctx, payload.ReplayID, eventRow.EndpointID)

	return nil
}

func (w *Worker) updateError(ctx context.Context, replayID pgtype.UUID, status, errMsg string, durationMs int32, endpointID pgtype.UUID) {
	w.repo.UpdateReplayError(ctx, repo.UpdateReplayErrorParams{
		ID:         replayID,
		Status:     status,
		Error:      pgtype.Text{String: errMsg, Valid: true},
		DurationMs: pgtype.Int4{Int32: durationMs, Valid: true},
	})
	w.publishResult(ctx, replayID, endpointID)
}

func (w *Worker) publishResult(ctx context.Context, replayID, endpointID pgtype.UUID) {
	result, err := w.repo.GetReplayByID(ctx, replayID)
	if err != nil {
		w.logger.Error("worker: failed to reload replay for SSE", "error", err)
		return
	}

	resp := ReplayResponse{
		ID:        result.ID,
		EventID:   result.EventID,
		TargetURL: result.TargetUrl,
		Status:    result.Status,
		CreatedAt: result.CreatedAt.Time,
	}
	if result.StatusCode.Valid {
		resp.StatusCode = &result.StatusCode.Int32
	}
	if result.ResponseBody.Valid {
		resp.ResponseBody = result.ResponseBody.String
	}
	if result.DurationMs.Valid {
		resp.DurationMs = &result.DurationMs.Int32
	}
	if result.Error.Valid {
		resp.Error = result.Error.String
	}

	data, _ := json.Marshal(resp)
	w.broker.Publish(endpointID, "replay.completed", data)
}
