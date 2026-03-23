package billing

import (
	"errors"
	"io"
	"log/slog"
	"net/http"

	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/auth"
	pkgjson "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/pkg/json"
)

type Handler struct {
	svc    *Service
	logger *slog.Logger
}

func NewHandler(svc *Service, logger *slog.Logger) *Handler {
	return &Handler{svc: svc, logger: logger}
}

// CreateCheckout handles GET /billing/checkout?plan=builder&provider=polar
func (h *Handler) CreateCheckout(w http.ResponseWriter, r *http.Request) {
	user, ok := auth.UserFromContext(r.Context())
	if !ok {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	plan := r.URL.Query().Get("plan")
	provider := r.URL.Query().Get("provider")

	if plan != "builder" && plan != "team" && plan != "pro" {
		http.Error(w, "invalid plan: must be builder, team, or pro", http.StatusBadRequest)
		return
	}

	var checkoutURL string
	var err error

	switch provider {
	case "polar":
		checkoutURL, err = h.svc.CreatePolarCheckout(r.Context(), user.ID, plan)
	case "flutterwave":
		checkoutURL, err = h.svc.CreateFlutterwaveCheckout(r.Context(), user.ID, user.Email, plan)
	default:
		http.Error(w, "invalid provider: must be polar or flutterwave", http.StatusBadRequest)
		return
	}

	if err != nil {
		if errors.Is(err, ErrInvalidPlan) {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		h.logger.Error("failed to create checkout", "provider", provider, "error", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	pkgjson.Write(w, http.StatusOK, CheckoutResponse{URL: checkoutURL})
}

// PolarWebhook handles POST /billing/polar-webhook
func (h *Handler) PolarWebhook(w http.ResponseWriter, r *http.Request) {
	body, err := io.ReadAll(r.Body)
	if err != nil {
		http.Error(w, "failed to read body", http.StatusBadRequest)
		return
	}

	if err := h.svc.HandlePolarWebhook(r.Context(), body, r.Header); err != nil {
		if errors.Is(err, ErrInvalidSignature) {
			http.Error(w, "invalid signature", http.StatusUnauthorized)
			return
		}
		h.logger.Error("polar webhook error", "error", err)
		// Still return 200 to avoid Polar retries on processing errors we've logged
	}

	w.WriteHeader(http.StatusOK)
}

// FlutterwaveWebhook handles POST /billing/flutterwave-webhook
func (h *Handler) FlutterwaveWebhook(w http.ResponseWriter, r *http.Request) {
	body, err := io.ReadAll(r.Body)
	if err != nil {
		http.Error(w, "failed to read body", http.StatusBadRequest)
		return
	}

	if err := h.svc.HandleFlutterwaveWebhook(r.Context(), body, r.Header); err != nil {
		if errors.Is(err, ErrInvalidSignature) {
			http.Error(w, "invalid signature", http.StatusUnauthorized)
			return
		}
		h.logger.Error("flutterwave webhook error", "error", err)
	}

	w.WriteHeader(http.StatusOK)
}
