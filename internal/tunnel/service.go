package tunnel

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"log/slog"

	repo "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/adapters/postgresql/sqlc"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

var (
	ErrTunnelNotFound     = errors.New("tunnel not found")
	ErrSlugRequired       = errors.New("slug is required")
	ErrSlugTaken          = errors.New("slug is already taken")
	ErrPaidPlanRequired   = errors.New("custom slugs require a paid plan")
	ErrInvalidSlugFormat  = errors.New("slug must contain only lowercase letters, numbers, and hyphens")
)

type Service interface {
	CreateEphemeral(ctx context.Context, userID pgtype.UUID) (Tunnel, error)
	ReserveCustom(ctx context.Context, userID pgtype.UUID, requestedSlug string, plan string) (Tunnel, error)
	List(ctx context.Context, userID pgtype.UUID) ([]Tunnel, error)
	Revoke(ctx context.Context, id pgtype.UUID, userID pgtype.UUID) error
	MarkConnected(ctx context.Context, id pgtype.UUID, port int32) error
	MarkDisconnected(ctx context.Context, id pgtype.UUID) error
}

type svc struct {
	repo   *repo.Queries
	logger *slog.Logger
}

func NewService(repo *repo.Queries, logger *slog.Logger) Service {
	return &svc{repo: repo, logger: logger}
}

func slugGenerate() (string, error) {
	b := make([]byte, 6)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return hex.EncodeToString(b), nil
}

func isValidSlug(slug string) bool {
	if slug == "" {
		return false
	}
	for _, c := range slug {
		if !((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c == '-') {
			return false
		}
	}
	return true
}

func (s *svc) CreateEphemeral(ctx context.Context, userID pgtype.UUID) (Tunnel, error) {
	var slug string
	var err error

	for i := 0; i < 10; i++ {
		slug, err = slugGenerate()
		if err != nil {
			return Tunnel{}, err
		}

		_, err = s.repo.GetTunnelBySlug(ctx, slug)
		if err == pgx.ErrNoRows {
			break
		}
		if err != nil {
			return Tunnel{}, err
		}
		if i == 9 {
			return Tunnel{}, errors.New("failed to generate unique slug after 10 attempts")
		}
	}

	row, err := s.repo.CreateTunnel(ctx, repo.CreateTunnelParams{
		UserID: userID,
		Slug:   slug,
		Custom: false,
	})
	if err != nil {
		return Tunnel{}, err
	}

	return toTunnel(row), nil
}

func (s *svc) ReserveCustom(ctx context.Context, userID pgtype.UUID, requestedSlug string, plan string) (Tunnel, error) {
	if requestedSlug == "" {
		return Tunnel{}, ErrSlugRequired
	}

	if !isValidSlug(requestedSlug) {
		return Tunnel{}, ErrInvalidSlugFormat
	}

	if plan == "free" {
		return Tunnel{}, ErrPaidPlanRequired
	}

	_, err := s.repo.GetTunnelBySlug(ctx, requestedSlug)
	if err == nil {
		return Tunnel{}, ErrSlugTaken
	}
	if err != pgx.ErrNoRows {
		return Tunnel{}, err
	}

	row, err := s.repo.CreateTunnel(ctx, repo.CreateTunnelParams{
		UserID: userID,
		Slug:   requestedSlug,
		Custom: true,
	})
	if err != nil {
		return Tunnel{}, err
	}

	return toTunnel(row), nil
}

func (s *svc) List(ctx context.Context, userID pgtype.UUID) ([]Tunnel, error) {
	rows, err := s.repo.ListTunnelsByUser(ctx, userID)
	if err != nil {
		return nil, err
	}

	results := make([]Tunnel, 0, len(rows))
	for _, r := range rows {
		results = append(results, toTunnel(r))
	}
	return results, nil
}

func (s *svc) Revoke(ctx context.Context, id pgtype.UUID, userID pgtype.UUID) error {
	return s.repo.DeleteTunnel(ctx, repo.DeleteTunnelParams{
		ID:     id,
		UserID: userID,
	})
}

func (s *svc) MarkConnected(ctx context.Context, id pgtype.UUID, port int32) error {
	_, err := s.repo.UpdateTunnelConnected(ctx, repo.UpdateTunnelConnectedParams{
		ID:            id,
		LocalPortHint: pgtype.Int4{Int32: port, Valid: true},
	})
	return err
}

func (s *svc) MarkDisconnected(ctx context.Context, id pgtype.UUID) error {
	_, err := s.repo.UpdateTunnelDisconnected(ctx, id)
	return err
}

func toTunnel(row repo.Tunnel) Tunnel {
	t := Tunnel{
		ID:        row.ID,
		CreatedAt: row.CreatedAt.Time,
		UpdatedAt: row.UpdatedAt.Time,
		UserID:    row.UserID,
		Slug:      row.Slug,
		Custom:    row.Custom,
		Status:    Status(row.Status),
	}

	if row.LocalPortHint.Valid {
		port := row.LocalPortHint.Int32
		t.LocalPortHint = &port
	}

	if row.LastConnectedAt.Valid {
		connectedAt := row.LastConnectedAt.Time
		t.LastConnectedAt = &connectedAt
	}

	if row.LastDisconnectedAt.Valid {
		disconnectedAt := row.LastDisconnectedAt.Time
		t.LastDisconnectedAt = &disconnectedAt
	}

	return t
}
