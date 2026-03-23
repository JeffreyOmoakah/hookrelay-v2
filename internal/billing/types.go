package billing

type Plan string

const (
	PlanFree    Plan = "free"
	PlanBuilder Plan = "builder"
	PlanTeam    Plan = "team"
	PlanPro     Plan = "pro"
)

type Limits struct {
	Endpoints      int // -1 = unlimited
	RetentionDays  int
	EventsPerMonth int // -1 = unlimited
}

var PlanLimits = map[Plan]Limits{
	PlanFree:    {Endpoints: 1, RetentionDays: 7, EventsPerMonth: 500},
	PlanBuilder: {Endpoints: 5, RetentionDays: 30, EventsPerMonth: 10_000},
	PlanTeam:    {Endpoints: -1, RetentionDays: 90, EventsPerMonth: 100_000},
	PlanPro:     {Endpoints: -1, RetentionDays: 365, EventsPerMonth: -1},
}

// GetLimits returns the limits for a plan, defaulting to free.
func GetLimits(plan string) Limits {
	if l, ok := PlanLimits[Plan(plan)]; ok {
		return l
	}
	return PlanLimits[PlanFree]
}

// BillingConfig holds all payment provider configuration.
type BillingConfig struct {
	FrontendURL string

	PolarAccessToken    string
	PolarWebhookSecret  string
	PolarProductBuilder string
	PolarProductTeam    string
	PolarProductPro     string

	FlwSecretKey      string
	FlwSecretHash     string
	FlwProductBuilder string
	FlwProductTeam    string
	FlwProductPro     string
}

type CheckoutResponse struct {
	URL string `json:"url"`
}
