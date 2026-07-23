package tunnel

import (
	"context"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"

	repo "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/adapters/postgresql/sqlc"
	"github.com/coder/websocket"
	"github.com/jackc/pgx/v5/pgtype"
)

type mockTunnelService struct {
	mu             sync.Mutex
	tunnels        []Tunnel
	createCalled   bool
	markConnCalled bool
	markDisconnCalled bool
}

func (m *mockTunnelService) CreateEphemeral(ctx context.Context, userID pgtype.UUID) (Tunnel, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.createCalled = true
	t := Tunnel{
		ID:     pgtype.UUID{Bytes: [16]byte{1, 2, 3}, Valid: true},
		Slug:   "test-slug",
		Custom: false,
		Status: StatusInactive,
	}
	m.tunnels = append(m.tunnels, t)
	return t, nil
}

func (m *mockTunnelService) ReserveCustom(ctx context.Context, userID pgtype.UUID, slug string, plan string) (Tunnel, error) {
	return Tunnel{}, nil
}

func (m *mockTunnelService) List(ctx context.Context, userID pgtype.UUID) ([]Tunnel, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.tunnels, nil
}

func (m *mockTunnelService) Revoke(ctx context.Context, id pgtype.UUID, userID pgtype.UUID) error {
	return nil
}

func (m *mockTunnelService) MarkConnected(ctx context.Context, id pgtype.UUID, port int32) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.markConnCalled = true
	return nil
}

func (m *mockTunnelService) MarkDisconnected(ctx context.Context, id pgtype.UUID) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.markDisconnCalled = true
	return nil
}

type mockAPIKeyVerifier struct {
	shouldFail bool
	user       repo.GetUserByIDRow
}

func (m *mockAPIKeyVerifier) Verify(ctx context.Context, rawKey string) (repo.GetUserByIDRow, error) {
	if m.shouldFail {
		return repo.GetUserByIDRow{}, ErrInvalidAPIKey
	}
	return m.user, nil
}

func TestConnectHandler_MissingAPIKey(t *testing.T) {
	svc := &mockTunnelService{}
	registry := NewRegistry()
	apiKeySvc := &mockAPIKeyVerifier{shouldFail: true}
	logger := newTestLogger()

	h := NewHandler(svc, registry, apiKeySvc, logger)

	req := httptest.NewRequest("GET", "/api/v1/tunnels/connect", nil)
	w := httptest.NewRecorder()

	h.Connect(w, req)

	if w.Code != http.StatusUnauthorized {
		t.Errorf("expected status 401, got %d", w.Code)
	}
}

func TestConnectHandler_InvalidAPIKey(t *testing.T) {
	svc := &mockTunnelService{}
	registry := NewRegistry()
	apiKeySvc := &mockAPIKeyVerifier{shouldFail: true}
	logger := newTestLogger()

	h := NewHandler(svc, registry, apiKeySvc, logger)

	req := httptest.NewRequest("GET", "/api/v1/tunnels/connect", nil)
	req.Header.Set("Authorization", "Bearer invalid-key")
	w := httptest.NewRecorder()

	h.Connect(w, req)

	if w.Code != http.StatusUnauthorized {
		t.Errorf("expected status 401, got %d", w.Code)
	}
}

func (m *mockTunnelService) wasCreateCalled() bool {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.createCalled
}

func (m *mockTunnelService) wasMarkConnCalled() bool {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.markConnCalled
}

func TestConnectHandler_SuccessfulConnection(t *testing.T) {
	svc := &mockTunnelService{}
	registry := NewRegistry()
	userID := pgtype.UUID{Bytes: [16]byte{1, 2, 3, 4}, Valid: true}
	apiKeySvc := &mockAPIKeyVerifier{
		shouldFail: false,
		user: repo.GetUserByIDRow{
			ID:   userID,
			Plan: "free",
		},
	}
	logger := newTestLogger()

	h := NewHandler(svc, registry, apiKeySvc, logger)

	server := httptest.NewServer(http.HandlerFunc(h.Connect))
	defer server.Close()

	wsURL := "ws" + strings.TrimPrefix(server.URL, "http") + "/api/v1/tunnels/connect"
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	wsConn, _, err := websocket.Dial(ctx, wsURL, &websocket.DialOptions{
		HTTPHeader: http.Header{
			"Authorization": []string{"Bearer valid-key"},
		},
	})
	if err != nil {
		t.Fatalf("failed to dial websocket: %v", err)
	}
	defer wsConn.Close(websocket.StatusNormalClosure, "")

	time.Sleep(100 * time.Millisecond)

	if !svc.wasCreateCalled() {
		t.Error("expected CreateEphemeral to be called")
	}

	if !svc.wasMarkConnCalled() {
		t.Error("expected MarkConnected to be called")
	}

	_, ok := registry.Get("test-slug")
	if !ok {
		t.Error("expected tunnel to be registered")
	}
}

func TestConnectHandler_ConflictWhenAlreadyConnected(t *testing.T) {
	svc := &mockTunnelService{
		tunnels: []Tunnel{
			{
				ID:     pgtype.UUID{Bytes: [16]byte{1, 2, 3}, Valid: true},
				Slug:   "existing-slug",
				Custom: true,
				Status: StatusActive,
			},
		},
	}
	registry := NewRegistry()
	registry.Register("existing-slug", &Conn{Slug: "existing-slug"})

	userID := pgtype.UUID{Bytes: [16]byte{1, 2, 3, 4}, Valid: true}
	apiKeySvc := &mockAPIKeyVerifier{
		shouldFail: false,
		user: repo.GetUserByIDRow{
			ID:   userID,
			Plan: "builder",
		},
	}
	logger := newTestLogger()

	h := NewHandler(svc, registry, apiKeySvc, logger)

	req := httptest.NewRequest("GET", "/api/v1/tunnels/connect", nil)
	req.Header.Set("Authorization", "Bearer valid-key")
	w := httptest.NewRecorder()

	h.Connect(w, req)

	if w.Code != http.StatusConflict {
		t.Errorf("expected status 409, got %d", w.Code)
	}
}

func (m *mockTunnelService) wasMarkDisconnCalled() bool {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.markDisconnCalled
}

func TestDisconnect_ClientClose_UnregistersAndMarksDisconnected(t *testing.T) {
	svc := &mockTunnelService{}
	registry := NewRegistry()
	userID := pgtype.UUID{Bytes: [16]byte{1, 2, 3, 4}, Valid: true}
	apiKeySvc := &mockAPIKeyVerifier{
		shouldFail: false,
		user: repo.GetUserByIDRow{
			ID:   userID,
			Plan: "free",
		},
	}
	logger := newTestLogger()

	h := NewHandler(svc, registry, apiKeySvc, logger)
	h.SetHeartbeatInterval(5 * time.Second)

	server := httptest.NewServer(http.HandlerFunc(h.Connect))
	defer server.Close()

	wsURL := "ws" + strings.TrimPrefix(server.URL, "http")
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	wsConn, _, err := websocket.Dial(ctx, wsURL, &websocket.DialOptions{
		HTTPHeader: http.Header{
			"Authorization": []string{"Bearer valid-key"},
		},
	})
	if err != nil {
		t.Fatalf("failed to dial websocket: %v", err)
	}

	time.Sleep(100 * time.Millisecond)

	if _, ok := registry.Get("test-slug"); !ok {
		t.Fatal("expected tunnel to be registered after connect")
	}

	wsConn.Close(websocket.StatusNormalClosure, "client closing")

	deadline := time.Now().Add(2 * time.Second)
	for time.Now().Before(deadline) {
		if _, ok := registry.Get("test-slug"); !ok {
			break
		}
		time.Sleep(50 * time.Millisecond)
	}

	if _, ok := registry.Get("test-slug"); ok {
		t.Error("expected tunnel to be unregistered after client close")
	}

	if !svc.wasMarkDisconnCalled() {
		t.Error("expected MarkDisconnected to be called after client close")
	}
}

func TestDisconnect_HeartbeatSurvivesMultipleCycles(t *testing.T) {
	svc := &mockTunnelService{}
	registry := NewRegistry()
	userID := pgtype.UUID{Bytes: [16]byte{1, 2, 3, 4}, Valid: true}
	apiKeySvc := &mockAPIKeyVerifier{
		shouldFail: false,
		user: repo.GetUserByIDRow{
			ID:   userID,
			Plan: "free",
		},
	}
	logger := newTestLogger()

	h := NewHandler(svc, registry, apiKeySvc, logger)
	h.SetHeartbeatInterval(100 * time.Millisecond)

	server := httptest.NewServer(http.HandlerFunc(h.Connect))
	defer server.Close()

	wsURL := "ws" + strings.TrimPrefix(server.URL, "http")
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	wsConn, _, err := websocket.Dial(ctx, wsURL, &websocket.DialOptions{
		HTTPHeader: http.Header{
			"Authorization": []string{"Bearer valid-key"},
		},
	})
	if err != nil {
		t.Fatalf("failed to dial websocket: %v", err)
	}
	defer wsConn.Close(websocket.StatusNormalClosure, "")

	time.Sleep(500 * time.Millisecond)

	if _, ok := registry.Get("test-slug"); !ok {
		t.Error("expected tunnel to remain registered through multiple heartbeat cycles")
	}
}

func TestReconnect_SameSlug_AfterDisconnect(t *testing.T) {
	svc := &mockTunnelService{
		tunnels: []Tunnel{
			{
				ID:     pgtype.UUID{Bytes: [16]byte{1, 2, 3}, Valid: true},
				Slug:   "my-slug",
				Custom: true,
				Status: StatusInactive,
			},
		},
	}
	registry := NewRegistry()
	userID := pgtype.UUID{Bytes: [16]byte{1, 2, 3, 4}, Valid: true}
	apiKeySvc := &mockAPIKeyVerifier{
		shouldFail: false,
		user: repo.GetUserByIDRow{
			ID:   userID,
			Plan: "builder",
		},
	}
	logger := newTestLogger()

	h := NewHandler(svc, registry, apiKeySvc, logger)
	h.SetHeartbeatInterval(5 * time.Second)

	server := httptest.NewServer(http.HandlerFunc(h.Connect))
	defer server.Close()

	wsURL := "ws" + strings.TrimPrefix(server.URL, "http")
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	wsConn1, _, err := websocket.Dial(ctx, wsURL, &websocket.DialOptions{
		HTTPHeader: http.Header{
			"Authorization": []string{"Bearer valid-key"},
		},
	})
	if err != nil {
		t.Fatalf("failed to dial websocket (1st): %v", err)
	}

	time.Sleep(100 * time.Millisecond)

	if _, ok := registry.Get("my-slug"); !ok {
		t.Fatal("expected tunnel to be registered after first connect")
	}

	wsConn1.Close(websocket.StatusNormalClosure, "closing first")

	deadline := time.Now().Add(2 * time.Second)
	for time.Now().Before(deadline) {
		if _, ok := registry.Get("my-slug"); !ok {
			break
		}
		time.Sleep(50 * time.Millisecond)
	}

	if _, ok := registry.Get("my-slug"); ok {
		t.Fatal("expected tunnel to be unregistered after first disconnect")
	}

	wsConn2, _, err := websocket.Dial(ctx, wsURL, &websocket.DialOptions{
		HTTPHeader: http.Header{
			"Authorization": []string{"Bearer valid-key"},
		},
	})
	if err != nil {
		t.Fatalf("failed to dial websocket (2nd): %v", err)
	}
	defer wsConn2.Close(websocket.StatusNormalClosure, "")

	time.Sleep(100 * time.Millisecond)

	if _, ok := registry.Get("my-slug"); !ok {
		t.Error("expected tunnel to be re-registered after reconnect with same slug")
	}
}

func newTestLogger() *slog.Logger {
	return slog.New(slog.NewTextHandler(io.Discard, nil))
}
