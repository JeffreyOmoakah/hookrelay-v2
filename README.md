# HookRelay

HookRelay is a webhook development and QA layer. Point third-party services at a capture URL to inspect, store, and replay payloads, or open a standalone tunnel from your machine to a public URL over a persistent WebSocket.

![Go 1.27](https://img.shields.io/badge/Go-1.27-00ADD8?logo=go&logoColor=white)
![Release](https://github.com/JeffreyOmoakah/hookrelay-v2/actions/workflows/release.yml/badge.svg)
![License](https://img.shields.io/badge/license-TBD-lightgrey)

<!-- TODO: Add demo GIF -->

## Core Features

**Capture & Replay**
- Public webhook ingestion at `POST /hooks/{slug}` with a 1 MB body cap, raw body preservation, JSON parsing when `Content-Type` is `application/json`, header and source IP capture, and plan-based monthly event quotas.
- Per-endpoint event listing and inspection through `/api/v1/endpoints/{id}/events` and `/api/v1/events/{id}`.
- Live updates over Server-Sent Events (`GET /api/v1/endpoints/{id}/stream`) for `webhook.captured` and `replay.completed`.
- Async replay through `POST /api/v1/events/{id}/replay` with optional `modified_body` override, stored status code, response body (64 KB cap), duration, and error.
- Reusable scenarios: create payloads per endpoint and run one or all against a target URL (`POST /api/v1/scenarios/{id}/run`, `POST /api/v1/endpoints/{id}/run-all`).
- Session auth (`/v1/auth/*`) and scoped API keys (`hr_live_...`), with endpoint limits per plan.

**WebSocket Tunnel Agent**
- `hookrelay login` stores an API key plus server and public host settings in `~/.hookrelay/config.yaml` (mode `0600`).
- `hookrelay tunnel <port>` dials `/api/v1/tunnels/connect` with a Bearer API key and receives a server-assigned slug.
- Public requests to `/t/{slug}/*` (any HTTP method) are forwarded to `localhost:<port>`; query strings and end-to-end headers are preserved, hop-by-hop headers are stripped.
- Server-side request multiplexing over one WebSocket using MessagePack frames and UUID request IDs.
- In-memory connection registry, server heartbeat pings, 30 s per-request timeout (`504`), disconnected tunnel (`502`), missing tunnel (`404`), and 10 MB request body limit (`413`).
- Tunnel status (`active` / `inactive`) and connection timestamps persisted in Postgres; list, reserve custom slugs (paid plans), and revoke via `/api/v1/tunnels`.

## Architecture & Request Lifecycle

```mermaid
flowchart LR
  subgraph Capture["Capture & Replay"]
    Provider[Third-party webhook<br/>POST /hooks/slug] --> CaptureH[Capture handler]
    CaptureH --> Quota{Endpoint lookup<br/>+ monthly quota}
    Quota --> Events[(PostgreSQL events)]
    Quota --> SSEBroker[In-process SSE broker]
    SSEBroker --> Browser[Browser / SSE client]
    Events --> ReplayAPI[Replay API<br/>POST /api/v1/events/id/replay]
    ReplayAPI --> Pending[(replays row: pending)]
    ReplayAPI --> Asynq[(Redis / Asynq)]
    Asynq --> Worker[Replay worker<br/>in-process, concurrency 10]
    Worker --> Target[Target URL]
    Worker --> ReplayRows[(replays result)]
    Worker --> SSEBroker
  end

  subgraph Tunnel["WebSocket Tunnel"]
    Caller[Public HTTP request<br/>GET/POST/... /t/slug/*] --> ProxyH[Tunnel proxy handler]
    ProxyH --> Registry[(In-memory registry<br/>slug -> Conn)]
    Registry --> WS[Persistent WebSocket<br/>MessagePack request/response frames]
    WS --> Agent[Local CLI agent<br/>hookrelay tunnel port]
    Agent --> Local[localhost:port]
    Local --> Agent
    Agent --> WS
    WS --> ProxyH
    ProxyH --> Caller
  end
```

### Project Layout

| Path | Responsibility |
| --- | --- |
| `cmd/server/` | Server entrypoint, env loading, dependency wiring, chi router, CORS, health check. |
| `cmd/agent/` | CLI (`login`, `tunnel`), local HTTP proxy, MessagePack frame handling, WS connector with backoff utilities. |
| `internal/tunnel/` | Tunnel protocol, pending-request multiplexing, connection registry, proxy handler, slug service, heartbeat and timeout handling. |
| `internal/capture/` | Public capture ingest, quota and body checks, event persistence, SSE publish. |
| `internal/replay/` | Replay enqueue service and Asynq worker that executes HTTP requests and records results. |
| `internal/event/` | Event queries with plan retention windows, JSONB parsing. |
| `internal/endpoint/` | Endpoint creation with plan limits and 12-char hex slugs. |
| `internal/scenario/` | Scenario CRUD and synchronous scenario execution against a target URL. |
| `internal/auth/`, `internal/apikey/` | Redis-backed sessions (30-day TTL, `session_id` cookie) and bcrypt-hashed API keys. |
| `internal/billing/` | Plan limits and Polar/Flutterwave checkout + signed webhook handlers. |
| `internal/sse/` | In-process fan-out broker and SSE stream handler. |
| `internal/adapters/postgresql/` | Goose migrations and sqlc-generated queries (`sqlc.yaml`). |
| `internal/pkg/` | Env helpers and strict JSON request helpers. |
| `web/` | Next.js 14 dashboard and docs; API base via `NEXT_PUBLIC_API_URL`. |
| `Dockerfile`, `docker-compose.yaml`, `Makefile` | Server image (runs migrations then binary), local Postgres/Redis, dev/build/release targets. |
| `.github/workflows/release.yml` | Tag-triggered agent binary release build. |

## Engineering Decisions & Trade-offs

- **Multiplexed MessagePack frames instead of one socket per request.** `FrameRequest` and `FrameResponse` (`internal/tunnel/types.go`) are encoded as binary WebSocket messages keyed by UUID. `Conn.Dispatch` registers a buffered channel in a pending map, guards writes with a mutex, and selects on response, timeout, caller context, or connection close (`internal/tunnel/protocol.go`). This lets one persistent connection carry concurrent HTTP requests without JSON overhead or concurrent-write races. Trade-off: request and response bodies are fully buffered into a single frame, so there is no true streaming for SSE, WebSockets, or large downloads through the tunnel.
- **Timeouts and cancellation at every hop.** The server pings each agent every `TUNNEL_HEARTBEAT_INTERVAL_SECONDS` (default 30 s) and closes dead connections on ping timeout. Each proxied request has its own timer (`TUNNEL_REQUEST_TIMEOUT_SECONDS`, default 30 s), plus the incoming request context. The agent's local HTTP client has a 30 s timeout and does not follow redirects (`cmd/agent/proxy.go`). Cleanup unregisters the slug, closes the socket, and marks the tunnel `inactive` even when the agent disappears. Tests explicitly cover dispatch timeout, closed connections, and goroutine leaks.
- **Tunnel transport is decoupled from capture/replay.** The tunnel lives in `internal/tunnel` with its own routes (`/t/{slug}/*`, `/api/v1/tunnels/connect`), registry, table, and CLI. It does not write webhook events or share the capture pipeline; the only shared infrastructure is API-key authentication, Postgres, and the same server binary. This keeps the tunnel a transport and the capture pipeline a storage/QA concern, so either can change without reshaping the other.
- **Capture is fail-open toward providers, with hard limits before storage.** `internal/capture` enforces a 1 MB body cap (`413`), rejects unknown slugs (`404`) and exhausted monthly quotas (`429`), but returns `200` after logging internal persistence failures so providers do not retry on HookRelay bugs. SSE fan-out is non-blocking: slow subscribers have a 32-message buffer and dropped messages rather than stalling ingestion (`internal/sse/broker.go`). Trade-off: internal failures can lose events that the sender believes were accepted, and the quota count and insert are separate queries, so concurrent requests can slightly exceed a quota boundary.
- **Replay is queued and observable.** The API inserts a `pending` replay row and enqueues an Asynq task (`replay:execute`) with `MaxRetry(2)` and a 30 s task timeout, returning `202` immediately (`internal/replay/service.go`). The worker runs in the same binary with concurrency 10, reuses the original method and headers, prefers `modified_body`, and persists a constrained status (`pending`, `success`, `failed`, `timeout`) plus a 64 KB response excerpt. Trade-off: there is no transactional outbox between the insert and queue enqueue, so an enqueue failure can leave an orphaned pending row; non-2xx and network failures are recorded and return `nil`, so only task/DB-level errors consume the retry budget.
- **State placement favors a single process.** Active tunnel presence is an `RWMutex` map in `internal/tunnel/registry.go`, while sessions and the replay queue live in Redis and API keys are stored as a plaintext prefix plus bcrypt hash. The hot proxy path does no database or Redis lookup, and API-key verification narrows candidates by indexed prefix before bcrypt. Trade-off: the registry is process-local, so horizontal scaling requires sticky routing or moving presence to a shared pub/sub layer. Session and API-key hashing choices avoid recoverable credentials at rest but still require a DB lookup per key-authenticated connection.

## Quickstart

### Prerequisites

- Go 1.27+ (`go.mod`)
- Docker and Docker Compose (Postgres 16 and Redis 7 from `docker-compose.yaml`)
- `goose` for migrations: `go install github.com/pressly/goose/v3/cmd/goose@latest`
- Node.js 18+ and npm only if you want the Next.js dashboard

### Run the server locally

```bash
cp .env.example .env
docker compose up -d

export DATABASE_URL='postgres://hookrelay:postgres@localhost:5432/hookrelay?sslmode=disable'
export REDIS_ADDR='localhost:6379'
export PORT='8080'
export FRONTEND_URL='http://localhost:3000'

make migrate-up
go run ./cmd/server
```

The server loads `.env` when present via `godotenv` and reads the same variables from the environment. `make migrate-up` runs Goose against `internal/adapters/postgresql/migrations`. The Dockerfile also installs Goose and runs migrations before `./server`; `docker compose` only starts Postgres and Redis.

### Capture and replay a webhook

```bash
# 1. Create an account; the session cookie is stored in cookies.txt
curl -s -c cookies.txt -X POST http://localhost:8080/v1/auth/signup \
  -H 'Content-Type: application/json' \
  -d '{"name":"Dev","email":"dev@example.com","password":"password123"}'

# 2. Create an endpoint; response includes "id" and "slug"
curl -s -b cookies.txt -X POST http://localhost:8080/api/v1/endpoints \
  -H 'Content-Type: application/json' \
  -d '{"name":"stripe"}'

# 3. Send a webhook to the returned slug
curl -i -X POST http://localhost:8080/hooks/<slug> \
  -H 'Content-Type: application/json' \
  -d '{"type":"invoice.paid","data":{"id":"in_123"}}'

# 4. Inspect stored events
curl -s -b cookies.txt http://localhost:8080/api/v1/endpoints/<endpoint_id>/events

# 5. Replay an event to a target that accepts the original HTTP method and headers
curl -s -b cookies.txt -X POST http://localhost:8080/api/v1/events/<event_id>/replay \
  -H 'Content-Type: application/json' \
  -d '{"target_url":"http://localhost:4000/webhook"}'

# 6. Check replay status
curl -s -b cookies.txt http://localhost:8080/api/v1/events/<event_id>/replays
```

### Start a tunnel

```bash
# Create an API key; the raw key is returned once in the "key" field
curl -s -b cookies.txt -X POST http://localhost:8080/api/v1/keys \
  -H 'Content-Type: application/json' \
  -d '{"name":"laptop"}'

# Build the agent -> bin/agent/hookrelay
make build-agent

# Configure it for the local server
./bin/agent/hookrelay login
# API key: hr_live_...
# Server URL [wss://hookrelay-v2.onrender.com]: ws://localhost:8080
# Public host [hookrelay-v2.onrender.com]: localhost:8080

# Forward a local service on port 3000
./bin/agent/hookrelay tunnel 3000
# Forwarding  http://localhost:8080/t/<assigned-slug> -> localhost:3000

# From another terminal
curl http://localhost:8080/t/<assigned-slug>/hello
```

The server assigns an ephemeral slug per connection, or reuses the account's first custom tunnel slug; a second connection to an already-connected slug is rejected with `409`. Use the full path after the slug (`/t/<slug>/...`); the server joins the wildcard path and query string.

### Run the web dashboard (optional)

```bash
cd web
npm install
NEXT_PUBLIC_API_URL=http://localhost:8080 npm run dev
```

## Configuration Reference

### Server environment variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `8080` | HTTP listen port (`:<PORT>`). |
| `DATABASE_URL` | none (required) | PostgreSQL DSN; used by the server and `make migrate-up`. |
| `REDIS_ADDR` | `localhost:6379` | Redis address for sessions and Asynq. |
| `REDIS_PASSWORD` | empty | Redis password. |
| `FRONTEND_URL` | `http://localhost:3000` | CORS origin and billing redirect base. |
| `POLAR_ACCESS_TOKEN` | empty | Polar checkout API token. |
| `POLAR_WEBHOOK_SECRET` | empty | Polar webhook signature secret. |
| `POLAR_PRODUCT_BUILDER` | empty | Polar product ID for builder plan. |
| `POLAR_PRODUCT_TEAM` | empty | Polar product ID for team plan. |
| `POLAR_PRODUCT_PRO` | empty | Polar product ID for pro plan. |
| `FLW_SECRET_KEY` | empty | Flutterwave secret key. |
| `FLW_SECRET_HASH` | empty | Flutterwave webhook secret hash. |
| `FLW_PRODUCT_BUILDER` | empty | Flutterwave plan ID for builder plan. |
| `FLW_PRODUCT_TEAM` | empty | Flutterwave plan ID for team plan. |
| `FLW_PRODUCT_PRO` | empty | Flutterwave plan ID for pro plan. |
| `TUNNEL_HEARTBEAT_INTERVAL_SECONDS` | `30` | Server WebSocket ping interval; also the ping timeout. |
| `TUNNEL_MAX_BODY_BYTES` | `10485760` (10 MB) | Maximum proxied request body; larger requests get `413`. |
| `TUNNEL_REQUEST_TIMEOUT_SECONDS` | `30` | Per-request tunnel timeout; expiry returns `504`. |
| `GOOSE_DRIVER` | `postgres` (set by Makefile/Dockerfile) | Goose migration driver. |
| `GOOSE_DBSTRING` | unset | Goose DSN; the Dockerfile sets it from `DATABASE_URL`. |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080` | Frontend API base (`web/lib/config.ts`). |

Plan limits enforced in code: free = 1 endpoint, 500 events/month, 7-day retention; builder = 5 endpoints, 10,000 events/month, 30-day retention; team = unlimited endpoints, 100,000 events/month, 90-day retention; pro = unlimited endpoints/events, 365-day retention.

### CLI commands and flags

| Command / flag | Default | Description |
| --- | --- | --- |
| `hookrelay login` | interactive | Prompts for API key, server URL, and public host; writes `~/.hookrelay/config.yaml`. |
| `hookrelay tunnel <port>` | required, `1-65535` | Opens the WebSocket tunnel and forwards to `localhost:<port>`. |
| `--slug <name>` | empty | Parsed by the CLI for future reserved-slug support; not currently sent to the server. |
| Server URL prompt | `wss://hookrelay-v2.onrender.com` | WebSocket base for the agent; use `ws://localhost:8080` for a local server. |
| Public host prompt | `hookrelay-v2.onrender.com` | Host printed in the forwarding URL. |
| `hookrelay help` | — | Prints usage. |

## Testing

```bash
go test ./cmd/... ./internal/...
```

Coverage is concentrated in the tunnel and agent packages: MessagePack frame round trips, multiplexed dispatch, timeout and connection-close paths, registry concurrency, proxy header/body handling, connect/disconnect/heartbeat flows with a fake API-key verifier, end-to-end WebSocket tunnel round trips over `httptest`, and concurrent load/goroutine-leak tests. Capture, replay, auth, billing, and scenario packages currently have no test files.

Use explicit `./cmd/... ./internal/...` paths rather than `go test ./...`: the full pattern also traverses `web/node_modules` (which contains a Go package), and the load tests are timing-sensitive under concurrent load.

## Roadmap

- Wire the reconnect/backoff/ping `Connector` in `cmd/agent/connect.go` into `main.go`, and either implement `--slug` or remove it from the CLI help.
- Stream tunnel request/response bodies in chunks instead of buffering complete frames.
- Replace the process-local tunnel registry with shared presence (Redis pub/sub) to support multiple server replicas.
- Add graceful shutdown (signal handling plus `http.Server.Shutdown` and Asynq drain).
- Add a scheduler for the existing `DeleteExpiredEvents` query and tests for the database-backed capture/replay/auth paths.

## Contributing

Open an issue before large changes, especially protocol or schema changes. Before a PR, run:

```bash
go build ./...
go vet ./...
go test ./cmd/... ./internal/...
```

Keep tunnel frame changes backward-compatible or document the migration in the PR. Database changes belong in a new numbered Goose migration; regenerate sqlc code with `make sqlc-gen`.

## License

No `LICENSE` file is present in this repository yet. Add one before distributing or accepting external contributions.
