package billing

import (
	"bytes"
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"strings"

	repo "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/adapters/postgresql/sqlc"
	"github.com/jackc/pgx/v5/pgtype"
)

var (
	ErrInvalidPlan      = errors.New("invalid plan")
	ErrInvalidProvider  = errors.New("provider must be 'polar' or 'flutterwave'")
	ErrInvalidSignature = errors.New("invalid webhook signature")
	ErrVerifyFailed     = errors.New("transaction verification failed")
)

type Service struct {
	repo   *repo.Queries
	cfg    BillingConfig
	logger *slog.Logger
}

func NewService(repo *repo.Queries, cfg BillingConfig, logger *slog.Logger) *Service {
	return &Service{repo: repo, cfg: cfg, logger: logger}
}

// --- Checkout creation ---

func (s *Service) CreatePolarCheckout(ctx context.Context, userID pgtype.UUID, plan string) (string, error) {
	productID, err := s.polarProductID(plan)
	if err != nil {
		return "", err
	}

	body, _ := json.Marshal(map[string]any{
		"products":             []string{productID},
		"success_url":         s.cfg.FrontendURL + "/billing/success?provider=polar",
		"external_customer_id": userID.Bytes,
		"metadata": map[string]string{
			"user_id": fmt.Sprintf("%x", userID.Bytes),
			"plan":    plan,
		},
	})

	req, _ := http.NewRequestWithContext(ctx, http.MethodPost, "https://api.polar.sh/v1/checkouts/", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+s.cfg.PolarAccessToken)

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return "", fmt.Errorf("polar API error: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		respBody, _ := io.ReadAll(resp.Body)
		return "", fmt.Errorf("polar API %d: %s", resp.StatusCode, string(respBody))
	}

	var result struct {
		URL string `json:"url"`
	}
	json.NewDecoder(resp.Body).Decode(&result)
	return result.URL, nil
}

func (s *Service) CreateFlutterwaveCheckout(ctx context.Context, userID pgtype.UUID, email, plan string) (string, error) {
	productID, err := s.flwProductID(plan)
	if err != nil {
		return "", err
	}

	txRef := fmt.Sprintf("hr_%x_%s", userID.Bytes, plan)

	body, _ := json.Marshal(map[string]any{
		"tx_ref":       txRef,
		"amount":       s.flwPlanAmount(plan),
		"currency":     "NGN",
		"redirect_url": s.cfg.FrontendURL + "/billing/success?provider=flutterwave",
		"payment_plan": productID,
		"customer": map[string]string{
			"email": email,
		},
		"meta": map[string]string{
			"user_id": fmt.Sprintf("%x", userID.Bytes),
			"plan":    plan,
		},
	})

	req, _ := http.NewRequestWithContext(ctx, http.MethodPost, "https://api.flutterwave.com/v3/payments", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+s.cfg.FlwSecretKey)

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return "", fmt.Errorf("flutterwave API error: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		respBody, _ := io.ReadAll(resp.Body)
		return "", fmt.Errorf("flutterwave API %d: %s", resp.StatusCode, string(respBody))
	}

	var result struct {
		Data struct {
			Link string `json:"link"`
		} `json:"data"`
	}
	json.NewDecoder(resp.Body).Decode(&result)
	return result.Data.Link, nil
}

// --- Polar webhook ---

func (s *Service) HandlePolarWebhook(ctx context.Context, rawBody []byte, headers http.Header) error {
	// Verify Standard Webhooks signature
	if err := s.verifyPolarSignature(rawBody, headers); err != nil {
		return err
	}

	var event struct {
		Type string          `json:"type"`
		Data json.RawMessage `json:"data"`
	}
	if err := json.Unmarshal(rawBody, &event); err != nil {
		return err
	}

	switch event.Type {
	case "checkout.updated", "subscription.active":
		return s.handlePolarCheckoutComplete(ctx, event.Data)
	case "subscription.canceled", "subscription.revoked":
		return s.handlePolarSubscriptionCanceled(ctx, event.Data)
	}

	return nil
}

func (s *Service) handlePolarCheckoutComplete(ctx context.Context, data json.RawMessage) error {
	var payload struct {
		Metadata map[string]string `json:"metadata"`
		Status   string            `json:"status"`
		Product  struct {
			ID string `json:"id"`
		} `json:"product"`
	}
	if err := json.Unmarshal(data, &payload); err != nil {
		return err
	}

	// Only process completed/active
	if payload.Status != "succeeded" && payload.Status != "active" {
		return nil
	}

	userIDHex := payload.Metadata["user_id"]
	plan := payload.Metadata["plan"]
	if userIDHex == "" || plan == "" {
		// Try to resolve plan from product ID
		plan = s.planFromPolarProduct(payload.Product.ID)
		if plan == "" {
			s.logger.Warn("polar webhook: missing metadata", "data", string(data))
			return nil
		}
	}

	return s.updateUserPlan(ctx, userIDHex, plan)
}

func (s *Service) handlePolarSubscriptionCanceled(ctx context.Context, data json.RawMessage) error {
	var payload struct {
		Metadata map[string]string `json:"metadata"`
	}
	if err := json.Unmarshal(data, &payload); err != nil {
		return err
	}

	userIDHex := payload.Metadata["user_id"]
	if userIDHex == "" {
		return nil
	}

	return s.updateUserPlan(ctx, userIDHex, "free")
}

func (s *Service) verifyPolarSignature(body []byte, headers http.Header) error {
	msgID := headers.Get("webhook-id")
	timestamp := headers.Get("webhook-timestamp")
	sigHeader := headers.Get("webhook-signature")

	if msgID == "" || timestamp == "" || sigHeader == "" {
		return ErrInvalidSignature
	}

	// Decode the base64 secret
	secret, err := base64.StdEncoding.DecodeString(s.cfg.PolarWebhookSecret)
	if err != nil {
		return ErrInvalidSignature
	}

	// Compute HMAC-SHA256 of "{msg_id}.{timestamp}.{body}"
	toSign := fmt.Sprintf("%s.%s.%s", msgID, timestamp, string(body))
	mac := hmac.New(sha256.New, secret)
	mac.Write([]byte(toSign))
	expectedSig := base64.StdEncoding.EncodeToString(mac.Sum(nil))

	// The header can have multiple signatures separated by space, each prefixed with "v1,"
	for _, sig := range strings.Split(sigHeader, " ") {
		trimmed := strings.TrimPrefix(sig, "v1,")
		if hmac.Equal([]byte(trimmed), []byte(expectedSig)) {
			return nil
		}
	}

	return ErrInvalidSignature
}

// --- Flutterwave webhook ---

func (s *Service) HandleFlutterwaveWebhook(ctx context.Context, rawBody []byte, headers http.Header) error {
	// Verify hash
	verifHash := headers.Get("verif-hash")
	if verifHash == "" || verifHash != s.cfg.FlwSecretHash {
		return ErrInvalidSignature
	}

	var event struct {
		Event string `json:"event"`
		Data  struct {
			ID     int    `json:"id"`
			TxRef  string `json:"tx_ref"`
			Status string `json:"status"`
		} `json:"data"`
	}
	if err := json.Unmarshal(rawBody, &event); err != nil {
		return err
	}

	if event.Event != "charge.completed" || event.Data.Status != "successful" {
		return nil
	}

	// Re-verify transaction via Flutterwave API
	if err := s.verifyFlutterwaveTransaction(ctx, event.Data.ID); err != nil {
		return err
	}

	// Parse tx_ref: "hr_{userIDHex}_{plan}"
	parts := strings.SplitN(event.Data.TxRef, "_", 3)
	if len(parts) != 3 {
		s.logger.Warn("flutterwave webhook: invalid tx_ref", "tx_ref", event.Data.TxRef)
		return nil
	}

	userIDHex := parts[1]
	plan := parts[2]

	return s.updateUserPlan(ctx, userIDHex, plan)
}

func (s *Service) verifyFlutterwaveTransaction(ctx context.Context, txID int) error {
	url := fmt.Sprintf("https://api.flutterwave.com/v3/transactions/%d/verify", txID)
	req, _ := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	req.Header.Set("Authorization", "Bearer "+s.cfg.FlwSecretKey)

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return fmt.Errorf("flutterwave verify error: %w", err)
	}
	defer resp.Body.Close()

	var result struct {
		Status string `json:"status"`
		Data   struct {
			Status string `json:"status"`
		} `json:"data"`
	}
	json.NewDecoder(resp.Body).Decode(&result)

	if result.Status != "success" || result.Data.Status != "successful" {
		return ErrVerifyFailed
	}
	return nil
}

// --- helpers ---

func (s *Service) updateUserPlan(ctx context.Context, userIDHex, plan string) error {
	// Parse hex user ID to bytes then into pgtype.UUID
	var userID pgtype.UUID
	b, err := hexToBytes(userIDHex)
	if err != nil {
		return fmt.Errorf("invalid user_id hex: %w", err)
	}
	copy(userID.Bytes[:], b)
	userID.Valid = true

	_, err = s.repo.UpdateUserPlan(ctx, repo.UpdateUserPlanParams{
		ID:   userID,
		Plan: plan,
	})
	if err != nil {
		s.logger.Error("failed to update user plan", "user_id", userIDHex, "plan", plan, "error", err)
		return err
	}
	s.logger.Info("user plan updated", "user_id", userIDHex, "plan", plan)
	return nil
}

func (s *Service) polarProductID(plan string) (string, error) {
	switch plan {
	case "builder":
		return s.cfg.PolarProductBuilder, nil
	case "team":
		return s.cfg.PolarProductTeam, nil
	case "pro":
		return s.cfg.PolarProductPro, nil
	}
	return "", ErrInvalidPlan
}

func (s *Service) flwProductID(plan string) (string, error) {
	switch plan {
	case "builder":
		return s.cfg.FlwProductBuilder, nil
	case "team":
		return s.cfg.FlwProductTeam, nil
	case "pro":
		return s.cfg.FlwProductPro, nil
	}
	return "", ErrInvalidPlan
}

func (s *Service) planFromPolarProduct(productID string) string {
	switch productID {
	case s.cfg.PolarProductBuilder:
		return "builder"
	case s.cfg.PolarProductTeam:
		return "team"
	case s.cfg.PolarProductPro:
		return "pro"
	}
	return ""
}

func (s *Service) flwPlanAmount(plan string) int {
	// Naira amounts — adjust as needed
	switch plan {
	case "builder":
		return 5000
	case "team":
		return 15000
	case "pro":
		return 50000
	}
	return 0
}

func hexToBytes(h string) ([]byte, error) {
	if len(h) != 32 {
		return nil, fmt.Errorf("expected 32 hex chars, got %d", len(h))
	}
	b := make([]byte, 16)
	for i := 0; i < 16; i++ {
		_, err := fmt.Sscanf(h[i*2:i*2+2], "%02x", &b[i])
		if err != nil {
			return nil, err
		}
	}
	return b, nil
}
