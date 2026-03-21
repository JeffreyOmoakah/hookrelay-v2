package replay

import (
	"context"
	"encoding/json"
	"log/slog"
	"time"

	repo "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/adapters/postgresql/sqlc"
	"github.com/hibiken/asynq"
	"github.com/jackc/pgx/v5/pgtype"
)

type Service struct {
	repo   *repo.Queries
	queue  *asynq.Client
	logger *slog.Logger
}

func NewService(repo *repo.Queries, queue *asynq.Client, logger *slog.Logger) *Service {
	return &Service{repo: repo, queue: queue, logger: logger}
}

func (s *Service) Enqueue(ctx context.Context, eventID pgtype.UUID, req ReplayRequest) (ReplayResponse, error) {
	// Marshal modified body if provided
	var modifiedBody []byte
	if req.ModifiedBody != nil {
		modifiedBody, _ = json.Marshal(req.ModifiedBody)
	}

	// 1. Insert replay record (pending state)
	row, err := s.repo.InsertReplay(ctx, repo.InsertReplayParams{
		EventID:      eventID,
		TargetUrl:    req.TargetURL,
		ModifiedBody: modifiedBody,
	})
	if err != nil {
		return ReplayResponse{}, err
	}

	// 2. Enqueue Asynq job
	payload, _ := json.Marshal(JobPayload{ReplayID: row.ID, EventID: eventID})
	task := asynq.NewTask(TaskExecuteReplay, payload)
	_, err = s.queue.Enqueue(task, asynq.MaxRetry(2), asynq.Timeout(30*time.Second))
	if err != nil {
		return ReplayResponse{}, err
	}

	return toReplayResponse(row), nil
}

func (s *Service) ListByEvent(ctx context.Context, eventID pgtype.UUID) ([]ReplayResponse, error) {
	rows, err := s.repo.ListReplaysByEventID(ctx, eventID)
	if err != nil {
		return nil, err
	}

	results := make([]ReplayResponse, 0, len(rows))
	for _, r := range rows {
		results = append(results, toReplayResponseFromList(r))
	}
	return results, nil
}

func toReplayResponse(r repo.Replay) ReplayResponse {
	resp := ReplayResponse{
		ID:        r.ID,
		EventID:   r.EventID,
		TargetURL: r.TargetUrl,
		Status:    r.Status,
		CreatedAt: r.CreatedAt.Time,
	}
	if r.StatusCode.Valid {
		resp.StatusCode = &r.StatusCode.Int32
	}
	if r.ResponseBody.Valid {
		resp.ResponseBody = r.ResponseBody.String
	}
	if r.DurationMs.Valid {
		resp.DurationMs = &r.DurationMs.Int32
	}
	if r.Error.Valid {
		resp.Error = r.Error.String
	}
	return resp
}

func toReplayResponseFromList(r repo.ListReplaysByEventIDRow) ReplayResponse {
	resp := ReplayResponse{
		ID:        r.ID,
		EventID:   r.EventID,
		TargetURL: r.TargetUrl,
		Status:    r.Status,
		CreatedAt: r.CreatedAt.Time,
	}
	if r.StatusCode.Valid {
		resp.StatusCode = &r.StatusCode.Int32
	}
	if r.ResponseBody.Valid {
		resp.ResponseBody = r.ResponseBody.String
	}
	if r.DurationMs.Valid {
		resp.DurationMs = &r.DurationMs.Int32
	}
	if r.Error.Valid {
		resp.Error = r.Error.String
	}
	return resp
}
