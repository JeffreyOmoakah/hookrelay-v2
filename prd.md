# HookRelay — Backend PRD v2
**Version:** 2.1  
**Module:** `github.com/JeffreyOmoakah/hookrelay-v2.git`  
**Stack:** Go 1.25 · Chi v5 · PostgreSQL 16 · sqlc · Goose · Redis 7 · Asynq · pgx/v5 · Next.js 14 (separate frontend)  
**Target:** Production-grade webhook development and QA platform

---

## 1. Product Overview

HookRelay is a webhook development and QA layer. Developers point any third-party service (Stripe, GitHub, Shopify) at a HookRelay capture URL. Every incoming webhook is stored in **PostgreSQL**, streamed live to the frontend via SSE, and made replayable — original or mutated — to any target URL. Named test scenarios can be run in bulk from CI via API key.

### Webhook Storage — Explicit Answer

Webhooks (called **events**) are stored in **PostgreSQL** in the `events` table:

- `headers` → `JSONB` column (defaults to `'{}'`)
- `body` → `JSONB` column (parsed only when `Content-Type: application/json`)
- `raw_body` → `TEXT` column (always stored verbatim, regardless of content type)

Redis is **not** used for storage. Redis handles two things only: session tokens (auth) and the Asynq job queue (async replay jobs).

### Frontend

The UI is **Next.js 14** (App Router, separate deployment on Vercel). The Go backend exposes a pure JSON API — no server-side rendering, no Templ, no HTMX. The Next.js frontend consumes the REST API and connects to SSE endpoints for live event streaming.

```
┌─────────────────┐        JSON + SSE        ┌──────────────────┐
│   Next.js UI    │ ◄─────────────────────── │   Go API Server  │
│  (Vercel)       │ ────────────────────────►│   (Render)       │
└─────────────────┘     REST /api/v1/*        └────────┬─────────┘
                                                       │
                                          ┌────────────┼────────────┐
                                          ▼            ▼            ▼
                                      PostgreSQL     Redis       Asynq
                                      (events,      (sessions,  (replay
                                       users, etc)   job queue)  workers)
```

---

## 2. Project Structure

```
hookrelay-v2/
├── cmd/
│   └── server/
│       ├── main.go                         ← Entry point. Wires dependencies, starts server + Asynq worker
│       └── api.go                          ← application struct, Chi route registration, health check
│
├── internal/
│   ├── adapters/
│   │   └── postgresql/
│   │       ├── migrations/                 ← Goose .sql migration files
│   │       │   ├── 00001_create_users.sql
│   │       │   ├── 00002_create_endpoints.sql
│   │       │   ├── 00003_create_events.sql
│   │       │   ├── 00004_create_replays.sql
│   │       │   ├── 00005_create_scenarios.sql
│   │       │   └── 00006_create_api_keys.sql
│   │       └── sqlc/
│   │           ├── queries.sql             ← Single hand-written .sql query file (sqlc input)
│   │           ├── db.go                   ← sqlc generated
│   │           ├── models.go              ← sqlc generated structs
│   │           ├── querier.go             ← sqlc generated Querier interface
│   │           └── queries.sql.go         ← sqlc generated query methods
│   │
│   ├── auth/
│   │   ├── handler.go                      ← HTTP handlers: signup, login, logout, getMe
│   │   ├── service.go                      ← Service interface + impl: hash, verify, session CRUD
│   │   ├── middleware.go                   ← RequireAuth, UserFromContext, SetUserInContext
│   │   └── types.go                        ← sessions, createSignupReq, loginReq
│   │
│   ├── capture/
│   │   ├── handler.go                      ← POST /hooks/{slug} capture handler
│   │   ├── service.go                      ← Parse + persist incoming webhook, enforce quota
│   │   └── types.go                        ← CapturedEvent
│   │
│   ├── endpoint/
│   │   ├── handler.go                      ← CRUD handlers for endpoints
│   │   ├── service.go                      ← Create, list, delete + slug generation + plan limits
│   │   └── types.go                        ← CreateEndpointRequest, EndpointResponse
│   │
│   ├── event/
│   │   ├── handler.go                      ← List, get single event handlers
│   │   ├── service.go                      ← Event retrieval + retention filtering by plan
│   │   └── types.go                        ← EventResponse
│   │
│   ├── replay/
│   │   ├── handler.go                      ← POST /events/{id}/replay, GET /events/{id}/replays
│   │   ├── service.go                      ← Enqueue job, retrieve replay history
│   │   ├── worker.go                       ← Asynq worker: execute HTTP replay, publish SSE result
│   │   └── types.go                        ← ReplayRequest, ReplayResponse, JobPayload
│   │
│   ├── scenario/
│   │   ├── handler.go                      ← CRUD + run + runAll handlers
│   │   ├── service.go                      ← Create, list, delete, run single, run all
│   │   └── types.go                        ← ScenarioResponse, ScenarioRunResult, BulkRunResult
│   │
│   ├── apikey/
│   │   ├── handler.go                      ← Create, list, revoke key handlers
│   │   ├── service.go                      ← Generate key, hash, verify, list, revoke
│   │   ├── middleware.go                   ← APIKeyAuth + EitherAuth (session OR API key)
│   │   └── types.go                        ← CreateKeyRequest, CreateKeyResponse, APIKeyListItem
│   │
│   ├── billing/
│   │   ├── handler.go                      ← Checkout, Polar webhook, Flutterwave webhook
│   │   ├── service.go                      ← Polar + Flutterwave checkout + webhook processing
│   │   └── types.go                        ← Plan, Limits, BillingConfig, CheckoutResponse
│   │
│   ├── sse/
│   │   ├── broker.go                       ← In-process fan-out broker (keyed by endpoint UUID)
│   │   ├── handler.go                      ← SSE HTTP handler (streams events to UI)
│   │   └── types.go                        ← Message, client
│   │
│   └── pkg/                                ← Shared internal utilities
│       ├── env/
│       │   └── env.go                      ← GetString, GetInt helpers with fallbacks
│       └── json/
│           └── json.go                     ← Read (decode) + Write (encode) helpers
│
├── web/                                    ← Next.js frontend (separate deployment)
│   ├── app/
│   │   ├── (marketing)/                    ← Landing page + pricing
│   │   ├── (app)/                          ← Protected dashboard, endpoints, settings
│   │   ├── (docs)/                         ← Documentation section
│   │   ├── auth/                           ← Login + register pages
│   │   └── layout.tsx                      ← Root layout
│   ├── components/                         ← UI components + shadcn/ui
│   ├── lib/                                ← api.ts, sse.ts, utils.ts
│   ├── hooks/                              ← use-auth.tsx, use-events.ts
│   ├── types/                              ← api.ts (TypeScript mirrors of Go types)
│   └── middleware.ts                       ← Relaxed pass-through (cross-origin cookie handling)
│
├── docker-compose.yaml
├── Dockerfile
├── .env
├── sqlc.yaml
├── Makefile
└── .air.toml
```

---

## 3. Data Model

All six tables live in PostgreSQL. Every table has `created_at` and `updated_at` columns with automatic `updated_at` triggers. This is the single source of truth for all data.

```sql
-- 00001_create_users.sql
CREATE TABLE users (
    id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    plan       TEXT        NOT NULL DEFAULT 'free',   -- free | builder | team | pro
    name       TEXT        NOT NULL,
    email      TEXT        NOT NULL UNIQUE,
    password   TEXT        NOT NULL                    -- bcrypt hash
);
-- Trigger: update_users_updated_at (auto-updates updated_at on row modification)

-- 00002_create_endpoints.sql
CREATE TABLE endpoints (
    id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    user_id    UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    slug       TEXT        NOT NULL UNIQUE,            -- 12-char hex token, forms the capture URL
    name       TEXT        NOT NULL
);
CREATE INDEX idx_endpoints_user_id ON endpoints(user_id);
CREATE INDEX idx_endpoints_slug    ON endpoints(slug);

-- 00003_create_events.sql  ← THIS IS WHERE WEBHOOKS LIVE
CREATE TABLE events (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    endpoint_id UUID        NOT NULL REFERENCES endpoints(id) ON DELETE CASCADE,
    method      TEXT        NOT NULL,
    headers     JSONB       NOT NULL DEFAULT '{}',     -- all HTTP headers as JSON object
    body        JSONB,                                 -- parsed body (null if not valid JSON)
    raw_body    TEXT,                                  -- raw body string, always stored verbatim
    source_ip   TEXT        NOT NULL DEFAULT ''
);
CREATE INDEX idx_events_endpoint_received ON events(endpoint_id, received_at DESC);
CREATE INDEX idx_events_received_at ON events(received_at DESC);

-- 00004_create_replays.sql
CREATE TABLE replays (
    id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    event_id       UUID        NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    target_url     TEXT        NOT NULL,
    modified_body  JSONB,                             -- null means original raw_body was used
    status         TEXT        NOT NULL DEFAULT 'pending',
    status_code    INT,                               -- null until job completes
    response_body  TEXT,
    duration_ms    INT,
    error          TEXT                               -- populated on network failure / timeout
);
ALTER TABLE replays
    ADD CONSTRAINT replays_status_check
    CHECK (status IN ('pending', 'success', 'failed', 'timeout'));
CREATE INDEX idx_replays_event_id   ON replays(event_id);
CREATE INDEX idx_replays_created_at ON replays(created_at DESC);

-- 00005_create_scenarios.sql
CREATE TABLE scenarios (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    endpoint_id UUID        NOT NULL REFERENCES endpoints(id) ON DELETE CASCADE,
    name        TEXT        NOT NULL,
    description TEXT        NOT NULL DEFAULT '',
    payload     JSONB       NOT NULL DEFAULT '{}',
    headers     JSONB       NOT NULL DEFAULT '{}'      -- optional override headers
);
CREATE INDEX idx_scenarios_endpoint_id ON scenarios(endpoint_id);

-- 00006_create_api_keys.sql
CREATE TABLE api_keys (
    id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    user_id    UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name       TEXT        NOT NULL,
    prefix     TEXT        NOT NULL,                   -- first 8 chars of raw key (stored plain for lookup)
    key_hash   TEXT        NOT NULL,                   -- bcrypt hash of full raw key
    last_used  TIMESTAMPTZ
);
CREATE INDEX idx_api_keys_user_id ON api_keys(user_id);
CREATE INDEX idx_api_keys_prefix  ON api_keys(prefix);
```

---

## 4. API Surface

All routes are registered in `cmd/server/api.go`. The backend serves JSON only — no HTML rendering.

```
PUBLIC (no auth)
  POST   /hooks/{slug}                         Capture incoming webhook

AUTH (session cookie: session_id)
  POST   /v1/auth/signup                       Register new user
  POST   /v1/auth/login                        Login
  DELETE /v1/auth/logout                        Logout (clears session)

SESSION-AUTHED API
  GET    /api/v1/me                             Get current user

  GET    /api/v1/endpoints                      List user's endpoints
  POST   /api/v1/endpoints                      Create endpoint
  DELETE /api/v1/endpoints/{id}                 Delete endpoint

  GET    /api/v1/endpoints/{id}/events          List events (paginated, filtered by plan retention)
  GET    /api/v1/events/{id}                    Get single event detail
  GET    /api/v1/events/{id}/replays            List replays for event
  POST   /api/v1/events/{id}/replay             Enqueue replay job (returns 202 Accepted)

  GET    /api/v1/endpoints/{id}/scenarios       List scenarios
  POST   /api/v1/scenarios                      Create scenario (from event payload or manual)
  DELETE /api/v1/scenarios/{id}                 Delete scenario
  POST   /api/v1/scenarios/{id}/run             Run single scenario → target URL

  GET    /api/v1/keys                           List API keys
  POST   /api/v1/keys                           Create API key
  DELETE /api/v1/keys/{id}                      Revoke API key

  GET    /billing/checkout?plan=X&provider=Y    Create checkout session (provider: polar | flutterwave)

DUAL AUTH (session cookie OR API key Bearer token)
  POST   /api/v1/endpoints/{id}/run-all         Bulk run all scenarios → target URL
  GET    /api/v1/endpoints/{id}/scenarios       List scenarios (also accessible via API key)
  POST   /api/v1/scenarios/{id}/run             Run single scenario (also accessible via API key)

SSE (session auth)
  GET    /api/v1/endpoints/{id}/stream          Live event stream for one endpoint

BILLING WEBHOOKS (no auth — signature verified in handler)
  POST   /billing/polar-webhook                 Polar webhook events (Standard Webhooks sig)
  POST   /billing/flutterwave-webhook           Flutterwave webhook events (verif-hash sig)

HEALTH
  GET    /health                                {"status":"ok|degraded","db":"ok|error","redis":"ok|error"}
```

---

## 5. Module Breakdown

Each module section covers what each file is responsible for and shows the actual shape of the code.

---

### 5.1 `cmd/server/main.go`

Entry point. Loads config from environment, initialises all dependencies (Postgres pool, Redis client, Asynq client), creates the `application` struct, and starts the server.

```go
package main

import (
    "context"
    "log/slog"
    "os"

    "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/pkg/env"
    "github.com/hibiken/asynq"
    "github.com/jackc/pgx/v5"
    "github.com/jackc/pgx/v5/pgxpool"
    "github.com/joho/godotenv"
    "github.com/redis/go-redis/v9"
)

func main() {
    _ = godotenv.Load()
    ctx, cancel := context.WithCancel(context.Background())
    defer cancel()

    port := env.GetString("PORT", "8080")
    cfg := config{
        addr: ":" + port,
        db: dbConfig{
            dsn: env.GetString("DATABASE_URL", ""),
        },
        redis: redisConfig{
            addr:     env.GetString("REDIS_ADDR", "localhost:6379"),
            password: env.GetString("REDIS_PASSWORD", ""),
        },
        frontendURL: env.GetString("FRONTEND_URL", "http://localhost:3000"),
        polar: polarConfig{
            accessToken:    env.GetString("POLAR_ACCESS_TOKEN", ""),
            webhookSecret:  env.GetString("POLAR_WEBHOOK_SECRET", ""),
            productBuilder: env.GetString("POLAR_PRODUCT_BUILDER", ""),
            productTeam:    env.GetString("POLAR_PRODUCT_TEAM", ""),
            productPro:     env.GetString("POLAR_PRODUCT_PRO", ""),
        },
        flutterwave: flutterwaveConfig{
            secretKey:      env.GetString("FLW_SECRET_KEY", ""),
            secretHash:     env.GetString("FLW_SECRET_HASH", ""),
            productBuilder: env.GetString("FLW_PRODUCT_BUILDER", ""),
            productTeam:    env.GetString("FLW_PRODUCT_TEAM", ""),
            productPro:     env.GetString("FLW_PRODUCT_PRO", ""),
        },
    }

    logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
    slog.SetDefault(logger)

    // Postgres pool — simple protocol for PgBouncer/Render compatibility
    poolCfg, err := pgxpool.ParseConfig(cfg.db.dsn)
    if err != nil {
        logger.Error("unable to parse database URL", "error", err)
        os.Exit(1)
    }
    poolCfg.ConnConfig.DefaultQueryExecMode = pgx.QueryExecModeSimpleProtocol

    pool, err := pgxpool.NewWithConfig(ctx, poolCfg)
    if err != nil {
        logger.Error("unable to connect to database pool", "error", err)
        os.Exit(1)
    }
    defer pool.Close()

    // Redis client (for sessions)
    rdb := redis.NewClient(&redis.Options{
        Addr:     cfg.redis.addr,
        Password: cfg.redis.password,
    })
    if err := rdb.Ping(ctx).Err(); err != nil {
        logger.Error("unable to connect to redis", "error", err)
        os.Exit(1)
    }
    defer rdb.Close()

    // Asynq client (for enqueuing replay jobs)
    asynqRedisOpt := asynq.RedisClientOpt{
        Addr:     cfg.redis.addr,
        Password: cfg.redis.password,
    }
    asynqClient := asynq.NewClient(asynqRedisOpt)
    defer asynqClient.Close()

    api := application{
        config:      cfg,
        db:          pool,
        redis:       rdb,
        asynqClient: asynqClient,
        asynqRedis:  asynqRedisOpt,
        logger:      logger,
    }

    logger.Info("server starting", "addr", cfg.addr)
    if err := api.run(api.mount()); err != nil {
        logger.Error("server crashed", "error", err)
        os.Exit(1)
    }
}
```

**Why `cmd/server/`:** Keeps the entry point isolated. `main.go` owns the dependency graph — config, DB connections, Redis, Asynq. `api.go` owns route registration and the `application` struct. Neither bleeds into the other.

---

### 5.2 `cmd/server/api.go`

The `application` struct holds all shared dependencies. `mount()` registers all Chi routes. `run()` starts the HTTP server with `WriteTimeout: 0` (required for SSE streams).

```go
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
    "github.com/go-chi/chi/middleware"
    "github.com/go-chi/chi/v5"
    "github.com/go-chi/cors"
    "github.com/hibiken/asynq"
    "github.com/jackc/pgx/v5/pgxpool"
    "github.com/redis/go-redis/v9"
)

type application struct {
    config      config
    db          *pgxpool.Pool
    redis       *redis.Client
    asynqClient *asynq.Client
    asynqRedis  asynq.RedisClientOpt
    logger      *slog.Logger
}

type config struct {
    addr        string
    db          dbConfig
    redis       redisConfig
    frontendURL string
    polar       polarConfig
    flutterwave flutterwaveConfig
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
        AllowedOrigins:   []string{app.config.frontendURL, "http://localhost:3000"},
        AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
        AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "Cookie"},
        ExposedHeaders:   []string{"Set-Cookie"},
        AllowCredentials: true,
        MaxAge:           300,
    }))

    r.Get("/health", app.healthCheck)

    queries := repo.New(app.db)

    // Auth
    userService := auth.NewService(queries, app.db, app.redis, app.logger)
    userHandler := auth.NewHandler(userService, app.logger)
    authMW := auth.NewMiddleware(userService)

    // SSE broker (in-process fan-out)
    sseBroker := sse.NewBroker()
    sseHandler := sse.NewHandler(sseBroker, app.logger)

    // Domain services + handlers
    endpointSvc := endpoint.NewService(queries, app.logger)
    endpointHandler := endpoint.NewHandler(endpointSvc, app.logger)

    captureSvc := capture.NewService(queries, sseBroker, app.logger)
    captureHandler := capture.NewHandler(captureSvc, app.logger)

    eventSvc := event.NewService(queries, app.logger)
    eventHandler := event.NewHandler(eventSvc, queries, app.logger)

    replaySvc := replay.NewService(queries, app.asynqClient, app.logger)
    replayHandler := replay.NewHandler(replaySvc, app.logger)

    scenarioSvc := scenario.NewService(queries, app.logger)
    scenarioHandler := scenario.NewHandler(scenarioSvc, queries, app.logger)

    apiKeySvc := apikey.NewService(queries, app.logger)
    apiKeyHandler := apikey.NewHandler(apiKeySvc, app.logger)
    apiKeyMW := apikey.NewMiddleware(apiKeySvc, authMW)

    // Asynq worker server (background goroutine)
    replayWorker := replay.NewWorker(queries, sseBroker, app.logger)
    asynqSrv := asynq.NewServer(app.asynqRedis, asynq.Config{Concurrency: 10})
    mux := asynq.NewServeMux()
    mux.HandleFunc(replay.TaskExecuteReplay, replayWorker.ExecuteReplay)
    go func() {
        if err := asynqSrv.Run(mux); err != nil {
            app.logger.Error("asynq server error", "error", err)
        }
    }()

    // Billing
    billingCfg := billing.BillingConfig{ /* ... from app.config ... */ }
    billingSvc := billing.NewService(queries, billingCfg, app.logger)
    billingHandler := billing.NewHandler(billingSvc, app.logger)

    // Public — capture incoming webhooks (no auth)
    r.Post("/hooks/{slug}", captureHandler.Capture)

    // Billing webhooks — no auth, signature verified in handler
    r.Post("/billing/polar-webhook", billingHandler.PolarWebhook)
    r.Post("/billing/flutterwave-webhook", billingHandler.FlutterwaveWebhook)

    // Auth routes — public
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
            r.Post("/", endpointHandler.Create)
            r.Delete("/{id}", endpointHandler.Delete)
            r.Get("/{id}/events", eventHandler.ListByEndpoint)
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
    })

    // SSE stream — outside timeout middleware
    r.With(authMW.RequireAuth).Get("/api/v1/endpoints/{id}/stream", sseHandler.Stream)

    // Billing checkout — session auth required
    r.Route("/billing", func(r chi.Router) {
        r.With(authMW.RequireAuth).Get("/checkout", billingHandler.CreateCheckout)
    })

    return r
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

func (app *application) healthCheck(w http.ResponseWriter, r *http.Request) {
    ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
    defer cancel()

    dbStatus := "ok"
    if err := app.db.Ping(ctx); err != nil { dbStatus = "error" }

    redisStatus := "ok"
    if err := app.redis.Ping(ctx).Err(); err != nil { redisStatus = "error" }

    status := "ok"
    httpStatus := http.StatusOK
    if dbStatus != "ok" || redisStatus != "ok" {
        status = "degraded"
        httpStatus = http.StatusServiceUnavailable
    }

    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(httpStatus)
    json.NewEncoder(w).Encode(map[string]string{
        "status": status, "db": dbStatus, "redis": redisStatus,
    })
}
```

**Why `WriteTimeout: 0`:** SSE connections are long-lived. A global write timeout would kill them. The global `middleware.Timeout(60s)` applies to all other routes but the SSE handler is mounted outside that middleware group.

---

### 5.3 `internal/pkg/env/env.go`

Simple typed env helpers with fallbacks. No `log.Fatalf` — config is loaded inline in `main.go`.

```go
package env

import (
    "os"
    "strconv"
)

func GetString(key, fallback string) string {
    val, ok := os.LookupEnv(key)
    if !ok { return fallback }
    return val
}

func GetInt(key string, fallback int) int {
    val, ok := os.LookupEnv(key)
    if !ok { return fallback }
    ValAsInt, err := strconv.Atoi(val)
    if err != nil { return fallback }
    return ValAsInt
}
```

---

### 5.4 `internal/pkg/json/json.go`

Centralised JSON decode/encode. Every handler uses these two functions.

```go
package json

import (
    "encoding/json"
    "net/http"
)

func Write(w http.ResponseWriter, status int, data any) {
    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(status)
    json.NewEncoder(w).Encode(data)
}

func Read(r *http.Request, data any) error {
    decoder := json.NewDecoder(r.Body)
    decoder.DisallowUnknownFields()
    return decoder.Decode(data)
}
```

**Why:** Consistency. `Read` uses `DisallowUnknownFields` to reject typos in request bodies. `Write` sets `Content-Type` and status in one call.

---

### 5.5 `internal/auth/`

**`types.go`** — session struct and request types.

```go
package auth

import "time"

type sessions struct {
    ID        string
    UserID    string
    Email     string
    CreatedAt time.Time
    ExpiresAt time.Time
}

type createSignupReq struct {
    Name     string `json:"name"`
    Email    string `json:"email"`
    Password string `json:"password"`
}

type loginReq struct {
    Email    string `json:"email"`
    Password string `json:"password"`
}
```

**`service.go`** — `Service` interface with bcrypt, Redis sessions, transactional user creation.

```go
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

var ErrCredentialsRequired = errors.New("credentials required")

type Service interface {
    Signup(ctx context.Context, req createSignupReq) (string, repo.User, error)
    Login(ctx context.Context, req loginReq) (string, error)
    Logout(ctx context.Context, sessionID string) error
    ValidateSession(ctx context.Context, sessionID string) (repo.GetUserByIDRow, error)
}

type svc struct {
    repo   *repo.Queries
    db     *pgxpool.Pool
    redis  *redis.Client
    logger *slog.Logger
}

func NewService(repo *repo.Queries, db *pgxpool.Pool, redis *redis.Client, logger *slog.Logger) Service {
    return &svc{repo: repo, db: db, redis: redis, logger: logger}
}

func generateSessionID() (string, error) {
    b := make([]byte, 32)
    if _, err := rand.Read(b); err != nil { return "", err }
    return hex.EncodeToString(b), nil
}

func (s *svc) Signup(ctx context.Context, req createSignupReq) (string, repo.User, error) {
    if req.Email == "" || req.Password == "" {
        return "", repo.User{}, ErrCredentialsRequired
    }
    hashedPassword, _ := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)

    tx, _ := s.db.Begin(ctx)
    defer tx.Rollback(ctx)
    qtx := s.repo.WithTx(tx)

    row, err := qtx.CreateUser(ctx, repo.CreateUserParams{
        Name: req.Name, Email: req.Email, Password: string(hashedPassword), Plan: "free",
    })
    if err != nil { return "", repo.User{}, err }

    newUser := repo.User{
        ID: row.ID, Name: row.Name, Email: row.Email,
        Password: string(hashedPassword), Plan: row.Plan, CreatedAt: row.CreatedAt,
    }
    if err := tx.Commit(ctx); err != nil { return "", repo.User{}, err }

    sessionID, _ := s.createSession(ctx, newUser.ID.String(), newUser.Email)
    return sessionID, newUser, nil
}

func (s *svc) createSession(ctx context.Context, userID, email string) (string, error) {
    sessionID, _ := generateSessionID()
    session := sessions{
        ID: sessionID, UserID: userID, Email: email,
        CreatedAt: time.Now(), ExpiresAt: time.Now().Add(sessionTTL),
    }
    data, _ := json.Marshal(session)
    err := s.redis.Set(ctx, "session:"+sessionID, data, sessionTTL).Err()
    return sessionID, err
}

func (s *svc) ValidateSession(ctx context.Context, sessionID string) (repo.GetUserByIDRow, error) {
    data, err := s.redis.Get(ctx, "session:"+sessionID).Bytes()
    if err == redis.Nil { return repo.GetUserByIDRow{}, errors.New("session not found or expired") }
    if err != nil { return repo.GetUserByIDRow{}, err }

    var session sessions
    json.Unmarshal(data, &session)
    if time.Now().After(session.ExpiresAt) {
        s.redis.Del(ctx, "session:"+sessionID)
        return repo.GetUserByIDRow{}, errors.New("session expired")
    }

    var userID pgtype.UUID
    userID.Scan(session.UserID)
    return s.repo.GetUserByID(ctx, userID)
}
```

**`middleware.go`** — cookie-based session auth + context injection.

```go
package auth

import (
    "context"
    "net/http"

    repo "github.com/JeffreyOmoakah/hookrelay-v2.git/internal/adapters/postgresql/sqlc"
)

type contextKey string
const userContextKey contextKey = "user"

type Middleware struct{ svc Service }

func NewMiddleware(svc Service) *Middleware { return &Middleware{svc: svc} }

func (m *Middleware) RequireAuth(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        cookie, err := r.Cookie("session_id")
        if err != nil {
            http.Error(w, "unauthorized", http.StatusUnauthorized)
            return
        }

        user, err := m.svc.ValidateSession(r.Context(), cookie.Value)
        if err != nil {
            http.SetCookie(w, &http.Cookie{
                Name: "session_id", Value: "", HttpOnly: true,
                Secure: true, SameSite: http.SameSiteNoneMode,
                Path: "/", MaxAge: -1,
            })
            http.Error(w, "unauthorized", http.StatusUnauthorized)
            return
        }

        ctx := context.WithValue(r.Context(), userContextKey, user)
        next.ServeHTTP(w, r.WithContext(ctx))
    })
}

func UserFromContext(ctx context.Context) (repo.GetUserByIDRow, bool) {
    user, ok := ctx.Value(userContextKey).(repo.GetUserByIDRow)
    return user, ok
}

func SetUserInContext(ctx context.Context, user repo.GetUserByIDRow) context.Context {
    return context.WithValue(ctx, userContextKey, user)
}
```

**`handler.go`** — thin HTTP handlers, delegates to service. Cookie name is `session_id`, `SameSiteNoneMode` for cross-origin.

```go
func (h *handler) Signup(w http.ResponseWriter, r *http.Request) { /* ... */ }
func (h *handler) Login(w http.ResponseWriter, r *http.Request)  { /* ... */ }
func (h *handler) Logout(w http.ResponseWriter, r *http.Request) { /* ... */ }
func (h *handler) GetMe(w http.ResponseWriter, r *http.Request)  { /* ... */ }
```

---

### 5.6 `internal/capture/`

**`types.go`**

```go
package capture

import (
    "time"
    "github.com/jackc/pgx/v5/pgtype"
)

type CapturedEvent struct {
    ID         pgtype.UUID `json:"id"`
    EndpointID pgtype.UUID `json:"endpoint_id"`
    Method     string      `json:"method"`
    Headers    any         `json:"headers"`
    Body       any         `json:"body,omitempty"`
    RawBody    string      `json:"raw_body"`
    SourceIP   string      `json:"source_ip"`
    ReceivedAt time.Time   `json:"received_at"`
}
```

**`service.go`** — parses the incoming HTTP request, enforces plan quota, persists to PostgreSQL, publishes to SSE.

Key behaviours:
- 1MB hard body limit (`io.LimitReader`)
- JSON parse only when `Content-Type: application/json`
- Plan events-per-month quota enforced before insert
- SSE publish with `"webhook.captured"` event name

**`handler.go`** — always returns 200 to the webhook sender (except 404 for unknown slugs, 413 for body too large, 429 for quota exceeded).

---

### 5.7 `internal/replay/`

**`types.go`**

```go
package replay

import (
    "time"
    "github.com/jackc/pgx/v5/pgtype"
)

type ReplayRequest struct {
    TargetURL    string         `json:"target_url"`
    ModifiedBody map[string]any `json:"modified_body,omitempty"`
}

type ReplayResponse struct {
    ID           pgtype.UUID `json:"id"`
    EventID      pgtype.UUID `json:"event_id"`
    TargetURL    string      `json:"target_url"`
    Status       string      `json:"status"`          // "pending" | "success" | "failed" | "timeout"
    StatusCode   *int32      `json:"status_code,omitempty"`
    ResponseBody string      `json:"response_body,omitempty"`
    DurationMs   *int32      `json:"duration_ms,omitempty"`
    Error        string      `json:"error,omitempty"`
    CreatedAt    time.Time   `json:"created_at"`
}

type JobPayload struct {
    ReplayID pgtype.UUID `json:"replay_id"`
    EventID  pgtype.UUID `json:"event_id"`
}

const TaskExecuteReplay = "replay:execute"
```

**`service.go`** — inserts replay record (pending state), enqueues Asynq job with `MaxRetry(2)` and `Timeout(30s)`.

**`worker.go`** — Asynq handler that fires the HTTP request:
1. Loads replay + original event from DB
2. Uses `modified_body` if present, otherwise `raw_body`
3. Reuses original headers
4. 10s HTTP client timeout
5. Updates replay record via `UpdateReplaySuccess` / `UpdateReplayFailed` / `UpdateReplayError`
6. Publishes `"replay.completed"` to SSE broker

---

### 5.8 `internal/scenario/`

**`types.go`**

```go
package scenario

type CreateScenarioRequest struct {
    EndpointID  string         `json:"endpoint_id"`
    Name        string         `json:"name"`
    Description string         `json:"description,omitempty"`
    Payload     map[string]any `json:"payload"`
    Headers     map[string]any `json:"headers,omitempty"`
}

type RunScenarioRequest struct {
    TargetURL string `json:"target_url"`
}

type ScenarioRunResult struct {
    ScenarioID pgtype.UUID `json:"scenario_id"`
    Name       string      `json:"name"`
    StatusCode int         `json:"status_code"`
    DurationMs int         `json:"duration_ms"`
    Passed     bool        `json:"passed"`    // true if 2xx response
    Error      string      `json:"error,omitempty"`
}

type BulkRunResult struct {
    EndpointID  pgtype.UUID         `json:"endpoint_id"`
    TargetURL   string              `json:"target_url"`
    StartedAt   time.Time           `json:"started_at"`
    CompletedAt time.Time           `json:"completed_at"`
    Summary     BulkRunSummary      `json:"summary"`
    Results     []ScenarioRunResult `json:"results"`
}
```

**`service.go`** — `RunAll` is synchronous (CI callers wait for the result). Each scenario is fired sequentially with a 10s timeout.

---

### 5.9 `internal/apikey/`

**`types.go`**

```go
package apikey

type CreateKeyRequest struct {
    Name string `json:"name"`
}

type CreateKeyResponse struct {
    ID        pgtype.UUID `json:"id"`
    Name      string      `json:"name"`
    RawKey    string      `json:"key"`       // hr_live_<32 random bytes base64url>
    Prefix    string      `json:"prefix"`    // first 8 chars — shown in list view
    CreatedAt time.Time   `json:"created_at"`
}

type APIKeyListItem struct {
    ID        pgtype.UUID  `json:"id"`
    Name      string       `json:"name"`
    Prefix    string       `json:"prefix"`
    LastUsed  *time.Time   `json:"last_used,omitempty"`
    CreatedAt time.Time    `json:"created_at"`
}
```

**`middleware.go`** — dual auth support:

```go
// APIKeyAuth — Bearer token only
func (m *Middleware) APIKeyAuth(next http.Handler) http.Handler { /* ... */ }

// EitherAuth — tries session cookie first, then API key. 401 only if both fail.
func (m *Middleware) EitherAuth(next http.Handler) http.Handler { /* ... */ }
```

**Why `EitherAuth`:** Routes like `/run-all` and `/scenarios/{id}/run` need to work from both the dashboard (session cookie) and CI (API key). `EitherAuth` checks cookie first, falls back to Bearer token.

---

### 5.10 `internal/sse/`

**`broker.go`** — in-process pub/sub keyed by `pgtype.UUID` endpoint ID. Zero external dependencies.

```go
type Broker struct {
    mu      sync.RWMutex
    clients map[pgtype.UUID]map[*client]struct{}
}

func (b *Broker) Subscribe(endpointID pgtype.UUID) (<-chan Message, func()) { /* ... */ }
func (b *Broker) Publish(endpointID pgtype.UUID, event string, data []byte) { /* ... */ }
```

**`handler.go`** — SSE HTTP handler:
- Sets `text/event-stream`, `Cache-Control: no-cache`, `X-Accel-Buffering: no`
- 15s heartbeat comment to keep connections alive through proxies
- Cleans up empty endpoint maps on unsubscribe

Two SSE event types:
- `webhook.captured` — published by capture service when a new webhook arrives
- `replay.completed` — published by replay worker when a replay job finishes

---

### 5.11 `internal/billing/`

Dual payment provider: **Polar** (international) + **Flutterwave** (Naira/Africa).

**`types.go`**

```go
package billing

type Plan string
const (
    PlanFree    Plan = "free"
    PlanBuilder Plan = "builder"
    PlanTeam    Plan = "team"
    PlanPro     Plan = "pro"
)

var PlanLimits = map[Plan]Limits{
    PlanFree:    {Endpoints: 1,  RetentionDays: 7,   EventsPerMonth: 500},
    PlanBuilder: {Endpoints: 5,  RetentionDays: 30,  EventsPerMonth: 10_000},
    PlanTeam:    {Endpoints: -1, RetentionDays: 90,  EventsPerMonth: 100_000},
    PlanPro:     {Endpoints: -1, RetentionDays: 365, EventsPerMonth: -1},
}

type BillingConfig struct {
    FrontendURL         string
    PolarAccessToken    string
    PolarWebhookSecret  string
    PolarProductBuilder string
    PolarProductTeam    string
    PolarProductPro     string
    FlwSecretKey        string
    FlwSecretHash       string
    FlwProductBuilder   string
    FlwProductTeam      string
    FlwProductPro       string
}
```

**`service.go`** — handles:
- Polar checkout creation (POST to `api.polar.sh/v1/checkouts/`)
- Flutterwave checkout creation (POST to `api.flutterwave.com/v3/payments`)
- Polar webhook signature verification (Standard Webhooks HMAC-SHA256)
- Flutterwave webhook verification (verif-hash + transaction re-verification)
- Plan updates via `UpdateUserPlan` query

---

### 5.12 `internal/adapters/postgresql/sqlc/queries.sql`

Single query file containing all queries for all domains. sqlc generates the `repo` package.

Key queries:
- **Users:** `CreateUser`, `GetUserByID`, `GetUserByEmail`, `UpdateUser`, `UpdateUserPlan`, `DeleteUser`
- **Endpoints:** `CreateEndpoint`, `GetEndpointByID`, `GetEndpointBySlug`, `GetEndpointByIDAndUserID`, `ListEndpointsByUserID`, `CountEndpointsByUserID`, `UpdateEndpointName`, `DeleteEndpoint`
- **Events:** `InsertEvent`, `GetEventByID`, `ListEventsByEndpointID` (with retention filter), `CountEventsThisMonthByUserID` (quota check), `DeleteExpiredEvents`
- **Replays:** `InsertReplay` (status defaults to `'pending'`), `GetReplayByID`, `ListReplaysByEventID`, `UpdateReplaySuccess`, `UpdateReplayFailed`, `UpdateReplayError`
- **Scenarios:** `CreateScenario`, `GetScenarioByID`, `ListScenariosByEndpointID`, `UpdateScenario`, `DeleteScenario`
- **API Keys:** `CreateAPIKey`, `GetAPIKeysByPrefix`, `ListAPIKeysByUserID`, `UpdateAPIKeyLastUsed`, `DeleteAPIKey`

---

## 6. Build Phases

Phase ordering is infrastructure-first. You wire the environment before writing a single line of business logic.

---

### Phase 1 — Scaffold + Docker + Environment (Days 1–2)

**Goal:** `make dev` starts the server. Health check returns 200. Postgres and Redis are running in Docker.

**Deliverables:**
- `go.mod` with all dependencies pinned (pgx/v5, chi/v5, go-redis/v9, asynq, godotenv, bcrypt)
- `docker-compose.yaml` with Postgres 16 + Redis 7
- `internal/pkg/env/env.go` — `GetString`/`GetInt` helpers
- `cmd/server/main.go` — wires config, starts server
- `cmd/server/api.go` — `application` struct, registers only `GET /health`
- `.env` with all required vars
- `Makefile` with: `dev`, `build`, `docker-up`, `docker-down`, `migrate-up`, `migrate-down`, `sqlc-gen`
- `.air.toml` for hot reload

**Done when:** `curl localhost:8080/health` returns `{"status":"ok","db":"ok","redis":"ok"}` with Postgres and Redis containers running.

---

### Phase 2 — Database Schema + Migrations (Days 3–4)

**Goal:** All six tables exist with `updated_at` triggers. All sqlc queries written and generated Go code compiles clean.

**Deliverables:**
- `internal/adapters/postgresql/migrations/` — six migration files with Goose up/down
- `internal/adapters/postgresql/sqlc/queries.sql` — single query file
- `sqlc.yaml` pointed at the right paths, `repo` package, `pgx/v5` SQL package
- `make migrate-up` applies all migrations with zero errors
- `make sqlc-gen` produces clean, compiling Go code
- All indexes in place, `updated_at` triggers on all tables

**Done when:** `psql` into the running container, `\dt` shows all six tables. Generated sqlc code has no type errors.

---

### Phase 3 — Session Auth (Days 5–6)

**Goal:** Signup, login, logout working end-to-end via JSON API. Protected routes block unauthenticated requests.

**Deliverables:**
- `internal/auth/types.go` — session struct, request types
- `internal/auth/service.go` — `Service` interface, bcrypt, Redis session CRUD
- `internal/auth/middleware.go` — `RequireAuth`, `UserFromContext`, `SetUserInContext`
- `internal/auth/handler.go` — signup, login, logout, getMe
- `internal/pkg/json/json.go` — `Read`/`Write` helpers
- Routes registered in `cmd/server/api.go` under `/v1/auth/*` and `/api/v1/me`

**Done when:** `POST /v1/auth/signup` creates a user + returns `session_id` cookie. `GET /api/v1/me` with that cookie returns user JSON. `GET /api/v1/me` without cookie returns 401.

---

### Phase 4 — Capture Engine + SSE Broker (Days 7–10)

**Goal:** POST to a slug URL stores the webhook in Postgres and publishes it to the SSE stream.

**Deliverables:**
- `internal/capture/types.go`, `service.go`, `handler.go`
- `internal/sse/broker.go`, `handler.go`, `types.go`
- `internal/endpoint/types.go`, `service.go`, `handler.go` (create endpoint + slug generation + plan limits)
- `POST /hooks/{slug}` registered publicly
- `GET /api/v1/endpoints/{id}/stream` registered under session auth

**Done when:**
1. `POST /v1/auth/signup` → `POST /api/v1/endpoints` → get slug
2. Open two terminals: `curl -N /api/v1/endpoints/{id}/stream` in one
3. `curl -X POST /hooks/{slug} -d '{"test":"hello"}'` in the other
4. The SSE terminal prints the `webhook.captured` event immediately

---

### Phase 5 — Event + Replay Engine (Days 11–14)

**Goal:** Events are listable and paginated. Replays fire asynchronously and return results via SSE.

**Deliverables:**
- `internal/event/types.go`, `service.go`, `handler.go`
- `internal/replay/types.go`, `service.go`, `worker.go`, `handler.go`
- Asynq server started in `cmd/server/api.go` alongside the HTTP server
- `GET /api/v1/endpoints/{id}/events` — paginated, filtered by plan retention
- `GET /api/v1/events/{id}` — full event detail with headers + body
- `POST /api/v1/events/{id}/replay` — enqueues job, returns 202 Accepted with pending state
- `replay.completed` SSE event published when job finishes
- `GET /api/v1/events/{id}/replays` — replay history

**Done when:** Capture a webhook → list it via API → replay it to `https://httpbin.org/post` → see `replay.completed` SSE event with status code + response body.

---

### Phase 6 — Scenarios + API Keys (Days 15–17)

**Goal:** Save scenarios, run suites, authenticate via API key from a curl command.

**Deliverables:**
- `internal/scenario/types.go`, `service.go`, `handler.go`
- `internal/apikey/types.go`, `service.go`, `middleware.go`, `handler.go`
- `POST /api/v1/scenarios` — create from event payload
- `POST /api/v1/scenarios/{id}/run` — run to a target URL
- `POST /api/v1/endpoints/{id}/run-all` — bulk run, returns `BulkRunResult`
- API key CRUD endpoints
- `EitherAuth` middleware accepting session cookie OR `Authorization: Bearer hr_live_...`

**Done when:**
```bash
# Create API key in dashboard
# Save two scenarios against an endpoint
curl -X POST https://localhost:8080/api/v1/endpoints/{id}/run-all \
  -H "Authorization: Bearer hr_live_..." \
  -d '{"target_url":"http://localhost:9000/webhook"}'
# Returns BulkRunResult JSON with pass/fail per scenario
```

---

### Phase 7 — Billing + Limits + Deploy (Days 18–21)

**Goal:** Polar + Flutterwave checkout wired. Plan limits enforced. Deployed on Railway/Render. Ready to post.

**Deliverables:**
- `internal/billing/types.go`, `service.go`, `handler.go`
- Plan limits enforced in `capture.service.go` (events/month quota) and `endpoint.service.go` (endpoint count limit)
- `POST /billing/polar-webhook` — handles `checkout.updated`, `subscription.active`, `subscription.canceled`
- `POST /billing/flutterwave-webhook` — handles `charge.completed` with transaction re-verification
- `Dockerfile` (multi-stage: golang:1.25-alpine builder → alpine:3.20 runtime, goose included)
- Deploy with environment variables set
- `GET /health` returns `{"status":"ok","db":"ok","redis":"ok"}`
- CORS configured for the Next.js frontend origin

**Done when:** Create an account → upgrade to Builder via Polar test checkout → observe `users.plan` updated to `builder` in DB → confirm endpoint limit is now 5.

---

## 7. Makefile

```makefile
.PHONY: dev build migrate-up migrate-down sqlc-gen templ-gen docker-up docker-down web-dev web-build

dev:
	air -c .air.toml

build:
	go build -o bin/server ./cmd/server

docker-up:
	docker compose up -d

docker-down:
	docker compose down

migrate-up:
	GOOSE_DRIVER=postgres GOOSE_DBSTRING=$(DATABASE_URL) \
	goose -dir internal/db/migrations up

migrate-down:
	GOOSE_DRIVER=postgres GOOSE_DBSTRING=$(DATABASE_URL) \
	goose -dir internal/db/migrations down

sqlc-gen:
	sqlc generate

web-dev:
	cd web && npm run dev

web-build:
	cd web && npm run build
```

---

## 8. Environment Variables

```env
# Server
PORT=8080
DATABASE_URL=postgres://hookrelay:postgres@localhost:5432/hookrelay?sslmode=disable
REDIS_ADDR=localhost:6379
REDIS_PASSWORD=
APP_ENV=development

# Frontend (CORS + checkout redirects)
FRONTEND_URL=http://localhost:3000

# Polar (international payments)
POLAR_ACCESS_TOKEN=
POLAR_WEBHOOK_SECRET=
POLAR_PRODUCT_BUILDER=
POLAR_PRODUCT_TEAM=
POLAR_PRODUCT_PRO=

# Flutterwave (Naira payments)
FLW_SECRET_KEY=
FLW_SECRET_HASH=
FLW_PRODUCT_BUILDER=
FLW_PRODUCT_TEAM=
FLW_PRODUCT_PRO=
```

---

## 9. Out of Scope — Post-Launch

Build these when users ask for them by name:

- OAuth login (GitHub, Google)
- Team seats / multi-user workspaces
- Webhook forwarding / routing rules
- Alerting and monitoring
- Transformation pipelines
- Multi-region deployment
- SOC 2 compliance
