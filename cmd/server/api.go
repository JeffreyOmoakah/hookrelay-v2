package main

import (
	"context"
	"encoding/json"
	"log"
	"log/slog"
	"net/http"
	"time"

	repo "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/adapters/postgresql/sqlc"
	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/apikey"
	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/auth"
	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/billing"
	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/capture"
	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/endpoint"
	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/event"
	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/replay"
	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/scenario"
	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/sse"
	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/tunnel"
	"github.com/go-chi/chi/middleware"
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/cors"
	"github.com/hibiken/asynq"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/redis/go-redis/v9"
)

type application struct {
	config         config
	db             *pgxpool.Pool
	redis          *redis.Client
	asynqClient    *asynq.Client
	asynqRedis     asynq.RedisClientOpt
	logger         *slog.Logger
	tunnelRegistry *tunnel.Registry
}

type config struct {
	addr        string
	db          dbConfig
	redis       redisConfig
	frontendURL string
	polar       polarConfig
	flutterwave flutterwaveConfig
	tunnel      tunnelConfig
}

type dbConfig struct {
    dsn string
}

type redisConfig struct {
	addr     string
	password string
}

type polarConfig struct {
	accessToken    string
	webhookSecret  string
	productBuilder string
	productTeam    string
	productPro     string
}

type flutterwaveConfig struct {
	secretKey      string
	secretHash     string
	productBuilder string
	productTeam    string
	productPro     string
}

type tunnelConfig struct {
	heartbeatIntervalSeconds int
	maxBodyBytes             int
	requestTimeoutSeconds    int
}

func (app *application) mount() http.Handler {
    r := chi.NewRouter()
    r.Use(middleware.RequestID)
    r.Use(middleware.RealIP)
    r.Use(middleware.Logger)
    r.Use(middleware.Recoverer)
    r.Use(middleware.Timeout(60 * time.Second))

    // CORS — allow Next.js frontend
    r.Use(cors.Handler(cors.Options{
        AllowedOrigins:   []string{app.config.frontendURL, "http://localhost:3000", "https://hookrelay-v2-blush.vercel.app"},
        AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
        AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "Cookie"},
        ExposedHeaders:   []string{"Set-Cookie"},
        AllowCredentials: true,
        MaxAge:           300,
    }))

    // Health check — JSON with db + redis status
    r.Get("/health", app.healthCheck)

    queries := repo.New(app.db)

    // Auth
    userService := auth.NewService(queries, app.db, app.redis, app.logger)
    userHandler := auth.NewHandler(userService, app.logger)
    authMW := auth.NewMiddleware(userService)

    // SSE broker (in-process fan-out)
    sseBroker := sse.NewBroker()
    sseHandler := sse.NewHandler(sseBroker, app.logger)

    // Endpoint
    endpointSvc := endpoint.NewService(queries, app.logger)
    endpointHandler := endpoint.NewHandler(endpointSvc, app.logger)

    // Capture
    captureSvc := capture.NewService(queries, sseBroker, app.logger)
    captureHandler := capture.NewHandler(captureSvc, app.logger)

    // Event
    eventSvc := event.NewService(queries, app.logger)
    eventHandler := event.NewHandler(eventSvc, queries, app.logger)

    // Replay
    replaySvc := replay.NewService(queries, app.asynqClient, app.logger)
    replayHandler := replay.NewHandler(replaySvc, app.logger)

    // Scenario
    scenarioSvc := scenario.NewService(queries, app.logger)
    scenarioHandler := scenario.NewHandler(scenarioSvc, queries, app.logger)

    // API Key
    apiKeySvc := apikey.NewService(queries, app.logger)
    apiKeyHandler := apikey.NewHandler(apiKeySvc, app.logger)
    apiKeyMW := apikey.NewMiddleware(apiKeySvc, authMW)

    // Start Asynq worker server in background
    replayWorker := replay.NewWorker(queries, sseBroker, app.logger)
    asynqSrv := asynq.NewServer(app.asynqRedis, asynq.Config{
        Concurrency: 10,
    })
    mux := asynq.NewServeMux()
    mux.HandleFunc(replay.TaskExecuteReplay, replayWorker.ExecuteReplay)
    go func() {
        if err := asynqSrv.Run(mux); err != nil {
            app.logger.Error("asynq server error", "error", err)
        }
    }()

    // Billing
    billingCfg := billing.BillingConfig{
        FrontendURL:         app.config.frontendURL,
        PolarAccessToken:    app.config.polar.accessToken,
        PolarWebhookSecret:  app.config.polar.webhookSecret,
        PolarProductBuilder: app.config.polar.productBuilder,
        PolarProductTeam:    app.config.polar.productTeam,
        PolarProductPro:     app.config.polar.productPro,
        FlwSecretKey:        app.config.flutterwave.secretKey,
        FlwSecretHash:       app.config.flutterwave.secretHash,
        FlwProductBuilder:   app.config.flutterwave.productBuilder,
        FlwProductTeam:      app.config.flutterwave.productTeam,
        FlwProductPro:       app.config.flutterwave.productPro,
    }
	billingSvc := billing.NewService(queries, billingCfg, app.logger)
	billingHandler := billing.NewHandler(billingSvc, app.logger)

	// Tunnel
	tunnelSvc := tunnel.NewService(queries, app.logger)
	tunnelHandler := tunnel.NewHandler(tunnelSvc, app.tunnelRegistry, apiKeySvc, app.logger)
	if app.config.tunnel.heartbeatIntervalSeconds > 0 {
		tunnelHandler.SetHeartbeatInterval(time.Duration(app.config.tunnel.heartbeatIntervalSeconds) * time.Second)
	}
	if app.config.tunnel.requestTimeoutSeconds > 0 {
		tunnelHandler.SetRequestTimeout(time.Duration(app.config.tunnel.requestTimeoutSeconds) * time.Second)
	}
	if app.config.tunnel.maxBodyBytes > 0 {
		tunnelHandler.SetMaxBodyBytes(int64(app.config.tunnel.maxBodyBytes))
	}

	// Public — capture incoming webhooks (no auth)
	r.Post("/hooks/{slug}", captureHandler.Capture)

    // Billing webhooks — no auth, signature verified in handler
    r.Post("/billing/polar-webhook", billingHandler.PolarWebhook)
    r.Post("/billing/flutterwave-webhook", billingHandler.FlutterwaveWebhook)

    // Auth routes — public, no middleware
    r.Route("/v1/auth", func(r chi.Router) {
        r.Post("/signup", userHandler.Signup)
        r.Post("/login", userHandler.Login)
        r.Delete("/logout", userHandler.Logout)
    })

    // Session-authenticated API
    r.Route("/api/v1", func(r chi.Router) {
        r.Use(authMW.RequireAuth)
    
        r.Get("/me", userHandler.GetMe)
    
        r.Route("/endpoints", func(r chi.Router) {
            r.Get("/", endpointHandler.List)
            r.Get("/{id}", endpointHandler.Get)
            r.Post("/", endpointHandler.Create)
            r.Delete("/{id}", endpointHandler.Delete)
            r.Get("/{id}/events", eventHandler.ListByEndpoint)
    
            // Dual-auth: session OR API key — override the group middleware inline
            r.With(apiKeyMW.EitherAuth).Post("/{id}/run-all", scenarioHandler.RunAll)
            r.With(apiKeyMW.EitherAuth).Get("/{id}/scenarios", scenarioHandler.ListByEndpoint)
        })
    
        r.Route("/events", func(r chi.Router) {
            r.Get("/{id}", eventHandler.Get)
            r.Get("/{id}/replays", replayHandler.ListByEvent)
            r.Post("/{id}/replay", replayHandler.Enqueue)
        })
    
        r.Route("/scenarios", func(r chi.Router) {
            r.Post("/", scenarioHandler.Create)
            r.Delete("/{id}", scenarioHandler.Delete)
            r.With(apiKeyMW.EitherAuth).Post("/{id}/run", scenarioHandler.Run)
        })
    
	r.Route("/keys", func(r chi.Router) {
		r.Get("/", apiKeyHandler.List)
		r.Post("/", apiKeyHandler.Create)
		r.Delete("/{id}", apiKeyHandler.Revoke)
	})

	r.Route("/tunnels", func(r chi.Router) {
		r.Get("/", tunnelHandler.List)
		r.Post("/reserve", tunnelHandler.Reserve)
		r.Delete("/{id}", tunnelHandler.Delete)
	})
})

    // SSE stream — outside timeout middleware, auth only
    r.With(authMW.RequireAuth).Get("/api/v1/endpoints/{id}/stream", sseHandler.Stream)

    // Tunnel WebSocket — outside timeout middleware, API key auth only
    r.Get("/api/v1/tunnels/connect", tunnelHandler.Connect)

    // Tunnel proxy — public, all methods
    r.HandleFunc("/t/{slug}/*", tunnelHandler.Proxy)

    // Billing checkout — session auth required
    r.Route("/billing", func(r chi.Router) {
        r.With(authMW.RequireAuth).Get("/checkout", billingHandler.CreateCheckout)
    })

    return r
}

func (app *application) healthCheck(w http.ResponseWriter, r *http.Request) {
    ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
    defer cancel()

    dbStatus := "ok"
    if err := app.db.Ping(ctx); err != nil {
        dbStatus = "error"
    }

    redisStatus := "ok"
    if err := app.redis.Ping(ctx).Err(); err != nil {
        redisStatus = "error"
    }

    status := "ok"
    httpStatus := http.StatusOK
    if dbStatus != "ok" || redisStatus != "ok" {
        status = "degraded"
        httpStatus = http.StatusServiceUnavailable
    }

    activeTunnels := 0
    if app.tunnelRegistry != nil {
        activeTunnels = app.tunnelRegistry.Count()
    }

    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(httpStatus)
    json.NewEncoder(w).Encode(map[string]any{
        "status":         status,
        "db":             dbStatus,
        "redis":          redisStatus,
        "active_tunnels": activeTunnels,
    })
}

func (app *application) run(h http.Handler) error {
    srv := &http.Server{
        Addr:         app.config.addr,
        Handler:      h,
        ReadTimeout:  10 * time.Second,
        WriteTimeout: 0, // disabled — SSE streams need unlimited write time
        IdleTimeout:  time.Minute,
    }

    log.Printf("Starting server on %s", app.config.addr)
    return srv.ListenAndServe()
}