package endpoint

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"log/slog"

	repo "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/adapters/postgresql/sqlc"
	"github.com/jackc/pgx/v5/pgtype"
)

var (
	ErrEndpointNotFound = errors.New("endpoint not found")
	ErrLimitReached     = errors.New("endpoint limit reached for your plan")
	ErrNameRequired     = errors.New("endpoint name is required")
)

// Plan endpoint limits — matches billing.PlanLimits in PRD.
var planEndpointLimits = map[string]int{
	"free":    1,
	"builder": 5,
	"team":    -1, // unlimited
	"pro":     -1,
}

type Service struct {
	repo   *repo.Queries
	logger *slog.Logger
}

func NewService(repo *repo.Queries, logger *slog.Logger) *Service {
	return &Service{repo: repo, logger: logger}
}

func generateSlug() (string, error) {
	b := make([]byte, 6)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return hex.EncodeToString(b), nil // 12-char hex string
}

func (s *Service) Create(ctx context.Context, userID pgtype.UUID, plan string, req CreateEndpointRequest) (EndpointResponse, error) {
	if req.Name == "" {
		return EndpointResponse{}, ErrNameRequired
	}

	// Check plan limit
	limit, ok := planEndpointLimits[plan]
	if !ok {
		limit = 1 // default to free
	}
	if limit != -1 {
		count, err := s.repo.CountEndpointsByUserID(ctx, userID)
		if err != nil {
			return EndpointResponse{}, err
		}
		if int(count) >= limit {
			return EndpointResponse{}, ErrLimitReached
		}
	}

	slug, err := generateSlug()
	if err != nil {
		return EndpointResponse{}, err
	}

	row, err := s.repo.CreateEndpoint(ctx, repo.CreateEndpointParams{
		UserID: userID,
		Slug:   slug,
		Name:   req.Name,
	})
	if err != nil {
		return EndpointResponse{}, err
	}

	return toResponse(row), nil
}

func (s *Service) List(ctx context.Context, userID pgtype.UUID) ([]EndpointResponse, error) {
	rows, err := s.repo.ListEndpointsByUserID(ctx, userID)
	if err != nil {
		return nil, err
	}

	results := make([]EndpointResponse, 0, len(rows))
	for _, r := range rows {
		results = append(results, EndpointResponse{
			ID:        r.ID,
			Slug:      r.Slug,
			Name:      r.Name,
			CreatedAt: r.CreatedAt.Time,
			UpdatedAt: r.UpdatedAt.Time,
		})
	}
	return results, nil
}

func (s *Service) Get(ctx context.Context, endpointID, userID pgtype.UUID) (EndpointResponse, error) {
	row, err := s.repo.GetEndpointByIDAndUserID(ctx, repo.GetEndpointByIDAndUserIDParams{
		ID:     endpointID,
		UserID: userID,
	})
	if err != nil {
		return EndpointResponse{}, ErrEndpointNotFound
	}
	return EndpointResponse{
		ID:        row.ID,
		Slug:      row.Slug,
		Name:      row.Name,
		CreatedAt: row.CreatedAt.Time,
		UpdatedAt: row.UpdatedAt.Time,
	}, nil
}

func (s *Service) Delete(ctx context.Context, endpointID, userID pgtype.UUID) error {
	return s.repo.DeleteEndpoint(ctx, repo.DeleteEndpointParams{
		ID:     endpointID,
		UserID: userID,
	})
}

func toResponse(ep repo.Endpoint) EndpointResponse {
	return EndpointResponse{
		ID:        ep.ID,
		Slug:      ep.Slug,
		Name:      ep.Name,
		CreatedAt: ep.CreatedAt.Time,
		UpdatedAt: ep.UpdatedAt.Time,
	}
}
