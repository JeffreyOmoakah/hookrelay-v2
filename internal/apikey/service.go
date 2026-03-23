package apikey

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"errors"
	"log/slog"

	repo "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/adapters/postgresql/sqlc"
	"github.com/jackc/pgx/v5/pgtype"
	"golang.org/x/crypto/bcrypt"
)

var (
	ErrNameRequired = errors.New("api key name is required")
	ErrInvalidKey   = errors.New("invalid API key")
)

type Service struct {
	repo   *repo.Queries
	logger *slog.Logger
}

func NewService(repo *repo.Queries, logger *slog.Logger) *Service {
	return &Service{repo: repo, logger: logger}
}

func (s *Service) Create(ctx context.Context, userID pgtype.UUID, req CreateKeyRequest) (CreateKeyResponse, error) {
	if req.Name == "" {
		return CreateKeyResponse{}, ErrNameRequired
	}

	// Generate: "hr_live_" + 32 random bytes as base64url
	rawBytes := make([]byte, 32)
	if _, err := rand.Read(rawBytes); err != nil {
		return CreateKeyResponse{}, err
	}
	raw := "hr_live_" + base64.URLEncoding.EncodeToString(rawBytes)
	prefix := raw[:8]

	// bcrypt hash — store only the hash + plain prefix
	hash, err := bcrypt.GenerateFromPassword([]byte(raw), 12)
	if err != nil {
		return CreateKeyResponse{}, err
	}

	row, err := s.repo.CreateAPIKey(ctx, repo.CreateAPIKeyParams{
		UserID:  userID,
		Name:    req.Name,
		Prefix:  prefix,
		KeyHash: string(hash),
	})
	if err != nil {
		return CreateKeyResponse{}, err
	}

	return CreateKeyResponse{
		ID:        row.ID,
		Name:      row.Name,
		RawKey:    raw,
		Prefix:    prefix,
		CreatedAt: row.CreatedAt.Time,
	}, nil
}

// Verify validates a raw API key and returns the owning user.
func (s *Service) Verify(ctx context.Context, rawKey string) (repo.GetUserByIDRow, error) {
	if len(rawKey) < 8 {
		return repo.GetUserByIDRow{}, ErrInvalidKey
	}
	prefix := rawKey[:8]

	// Narrow candidates by prefix (fast DB lookup)
	keys, err := s.repo.GetAPIKeysByPrefix(ctx, prefix)
	if err != nil || len(keys) == 0 {
		return repo.GetUserByIDRow{}, ErrInvalidKey
	}

	// bcrypt compare each candidate (usually 1)
	for _, k := range keys {
		if bcrypt.CompareHashAndPassword([]byte(k.KeyHash), []byte(rawKey)) == nil {
			// Update last_used timestamp
			s.repo.UpdateAPIKeyLastUsed(ctx, k.ID)
			// Load full user
			user, err := s.repo.GetUserByID(ctx, k.UserID)
			if err != nil {
				return repo.GetUserByIDRow{}, err
			}
			return user, nil
		}
	}

	return repo.GetUserByIDRow{}, ErrInvalidKey
}

func (s *Service) List(ctx context.Context, userID pgtype.UUID) ([]APIKeyListItem, error) {
	rows, err := s.repo.ListAPIKeysByUserID(ctx, userID)
	if err != nil {
		return nil, err
	}

	results := make([]APIKeyListItem, 0, len(rows))
	for _, r := range rows {
		item := APIKeyListItem{
			ID:        r.ID,
			Name:      r.Name,
			Prefix:    r.Prefix,
			CreatedAt: r.CreatedAt.Time,
		}
		if r.LastUsed.Valid {
			t := r.LastUsed.Time
			item.LastUsed = &t
		}
		results = append(results, item)
	}
	return results, nil
}

func (s *Service) Revoke(ctx context.Context, keyID, userID pgtype.UUID) error {
	return s.repo.DeleteAPIKey(ctx, repo.DeleteAPIKeyParams{
		ID:     keyID,
		UserID: userID,
	})
}
