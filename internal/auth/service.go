package auth

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"time"

	repo "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/adapters/postgresql/sqlc"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/redis/go-redis/v9"
	"golang.org/x/crypto/bcrypt"
)

const sessionTTL = 30 * 24 * time.Hour

var (
	ErrCredentialsRequired = errors.New("credentials required")
)

type svc struct {
	repo *repo.Queries
	db   *pgxpool.Pool
	redis *redis.Client
	logger *slog.Logger
}

type Service interface {
	Signup(ctx context.Context, tempSignupReq createSignupReq) (string, repo.User, error)
	Login(ctx context.Context, req loginReq) (string, error)
	Logout(ctx context.Context, sessionID string) error
	ValidateSession(ctx context.Context, sessionID string) (repo.GetUserByIDRow, error)
}

func NewService(repo *repo.Queries, db *pgxpool.Pool, redis *redis.Client, logger *slog.Logger) Service {
	return &svc{
		repo: repo,
		db:   db,
		redis:  redis,   
        logger: logger,
	}
}

func generateSessionID() (string, error) {
    b := make([]byte, 32)
    _, err := rand.Read(b)
    if err != nil {
        return "", err
    }
    return hex.EncodeToString(b), nil
}

func (s *svc) createSession(ctx context.Context, userID string, email string) (string, error) {
    sessionID, err := generateSessionID()
    if err != nil {
        return "", err
    }

    session := sessions{
        ID:        sessionID,
        UserID:    userID,
        Email:     email,
        CreatedAt: time.Now(),
        ExpiresAt: time.Now().Add(sessionTTL),
    }

    data, err := json.Marshal(session)
    if err != nil {
        return "", err
    }

    // Key pattern:  session:<sessionID>
    err = s.redis.Set(ctx, "session:"+sessionID, data, sessionTTL).Err()
    if err != nil {
        return "", err
    }

    return sessionID, nil
}

func (s *svc) ValidateSession(ctx context.Context, sessionID string) (repo.GetUserByIDRow, error) {
    data, err := s.redis.Get(ctx, "session:"+sessionID).Bytes()
    if err == redis.Nil {
        return repo.GetUserByIDRow{}, errors.New("session not found or expired")
    }
    if err != nil {
        return repo.GetUserByIDRow{}, fmt.Errorf("redis error: %w", err)
    }

    var session sessions
    if err := json.Unmarshal(data, &session); err != nil {
        return repo.GetUserByIDRow{}, err
    }

    if time.Now().After(session.ExpiresAt) {
        s.redis.Del(ctx, "session:"+sessionID)
        return repo.GetUserByIDRow{}, errors.New("session expired")
    }

    // Parse UserID string back into pgtype.UUID and load full user from Postgres
    var userID pgtype.UUID
    if err := userID.Scan(session.UserID); err != nil {
        return repo.GetUserByIDRow{}, fmt.Errorf("invalid user ID in session: %w", err)
    }

    user, err := s.repo.GetUserByID(ctx, userID)
    if err != nil {
        return repo.GetUserByIDRow{}, fmt.Errorf("user not found: %w", err)
    }

    return user, nil
}

func (s *svc) Logout(ctx context.Context, sessionID string) error {
    return s.redis.Del(ctx, "session:"+sessionID).Err()
}

func (s *svc) Signup(ctx context.Context, tempSignupReq createSignupReq) (string, repo.User, error) {
	if tempSignupReq.Email == "" || tempSignupReq.Password == "" {
		return "", repo.User{}, ErrCredentialsRequired
	}
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(tempSignupReq.Password), bcrypt.DefaultCost)
	if err != nil {
		return "", repo.User{}, fmt.Errorf("failed to hash password: %w", err)
	}

	tx, err := s.db.Begin(ctx)
	if err != nil {
		return "", repo.User{}, err
	}
	defer tx.Rollback(ctx)

	qtx := s.repo.WithTx(tx)

	row, err := qtx.CreateUser(ctx, repo.CreateUserParams{
		Name:     tempSignupReq.Name,
		Email:    tempSignupReq.Email,
		Password: string(hashedPassword),
		Plan:     "free",
	})
	if err != nil {
		return "", repo.User{}, err
	}

	newUser := repo.User{
		ID:        row.ID,
		Name:      row.Name,
		Email:     row.Email,
		Password:  string(hashedPassword),
		Plan:      row.Plan,
		CreatedAt: row.CreatedAt,
	}

	if err := tx.Commit(ctx); err != nil {
		return "", repo.User{}, err
	}

	sessionID, err := s.createSession(ctx, newUser.ID.String(), newUser.Email)
	if err != nil {
		return "", repo.User{}, fmt.Errorf("failed to create session: %w", err)
	}

	return sessionID, newUser, nil
}

func (s *svc) Login(ctx context.Context, req loginReq) (string, error) {
    row, err := s.repo.GetUserByEmail(ctx, req.Email)
    if err != nil {
        return "", errors.New("invalid email or password")
    }

    err = bcrypt.CompareHashAndPassword([]byte(row.Password), []byte(req.Password))
    if err != nil {
        return "", errors.New("invalid email or password")
    }

    sessionID, err := s.createSession(ctx, row.ID.String(), row.Email)
    if err != nil {
        return "", fmt.Errorf("failed to create session: %w", err)
    }

    return sessionID, nil
}
