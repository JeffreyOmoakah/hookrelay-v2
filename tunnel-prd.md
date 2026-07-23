# HookRelay — Port Forwarding Tunnel PRD
**Version:** 1.0
**Module:** `github.com/JeffreyOmoakah/hookrelay-v2.git`
**Builds on:** `prd.md` v2.1 (Phases 1–7 assumed shipped)
**Scope:** Port Forwarding Tunnel only (webhook forwarding deferred)
**Stack:** unchanged — Go 1.25 · Chi v5 · PostgreSQL 16 · sqlc · Goose · Redis 7 · Asynq · pgx/v5 · Next.js 14

---

## 1. Overview

A local agent binary (`hookrelay tunnel <port>`) opens a persistent WebSocket to the server and is assigned a public slug. Any HTTP request to `https://tunnel.hookrelay.dev/t/{slug}/*` is proxied over that WebSocket to the agent, which forwards it to `localhost:{port}` and streams the response back — a real ngrok clone, standalone from the capture/replay pipeline.

**Locked decisions:**
- **Path-based routing** (`/t/{slug}/*`), not subdomain-per-tunnel — avoids wildcard TLS/DNS-01 complexity for v1.
- **Single-instance in-memory registry**, same pattern as the existing `sse.broker`. Horizontal scaling across multiple server instances is explicitly out of scope for v1 (see §6).
- **Buffered request/response**, not streaming. Large uploads/downloads and long-lived streaming connections through the tunnel are v2.
- **Free plan:** random ephemeral slug, dies on agent disconnect. **Paid plan:** reserved custom slug, persists across disconnects.

```
┌──────────────┐                                  ┌───────────────────┐
│  Public       │  HTTP  ──►  /t/{slug}/*  ──►     │   Go API Server   │
│  Caller       │                                  │   (tunnel module) │
└──────────────┘                                  └─────────┬──────────┘
                                                              │ WebSocket
                                                              │ (persistent)
                                                    ┌─────────▼──────────┐
                                                    │   hookrelay agent   │
                                                    │   (local CLI)       │
                                                    └─────────┬──────────┘
                                                              │ HTTP
                                                    ┌─────────▼──────────┐
                                                    │  localhost:{port}   │
                                                    │  (local dev server) │
                                                    └────────────────────┘
```

---

## 2. Updated Project Scaffold

```
hookrelay-v2/
├── cmd/
│   ├── server/
│   │   ├── main.go
│   │   └── api.go                          ← + tunnel route registration
│   └── agent/                              ← NEW: standalone CLI binary, separate main package
│       ├── main.go                         ← `hookrelay tunnel <port>` entry point
│       ├── connect.go                      ← WS dial, reconnect/backoff loop
│       ├── proxy.go                        ← forwards decoded requests to localhost:{port}
│       └── config.go                       ← reads API key from `~/.hookrelay/config.yaml`
│
├── internal/
│   ├── adapters/postgresql/
│   │   ├── migrations/
│   │   │   ├── 00001–00006_*.sql           (unchanged, existing six tables)
│   │   │   └── 00007_create_tunnels.sql    ← NEW
│   │   └── sqlc/
│   │       └── queries.sql                 ← + tunnels queries
│   │
│   ├── auth/            (unchanged)
│   ├── capture/         (unchanged)
│   ├── endpoint/        (unchanged)
│   ├── event/           (unchanged)
│   ├── replay/          (unchanged)
│   ├── scenario/        (unchanged)
│   ├── apikey/          (unchanged — WS handshake reuses its key verification)
│   ├── billing/         (unchanged — tunnel reserved-slug entitlement reads plan same as endpoint limits)
│   ├── sse/              (unchanged — untouched by this feature)
│   │
│   ├── tunnel/                             ← NEW MODULE
│   │   ├── handler.go                      ← WS upgrade handler (agent side), public proxy handler
│   │   ├── service.go                      ← create/list/revoke tunnel, slug generation
│   │   ├── registry.go                     ← in-memory map[slug]*Conn, connect/disconnect lifecycle
│   │   ├── protocol.go                     ← request/response framing, correlation IDs, multiplexing
│   │   └── types.go                        ← TunnelConn, FrameRequest, FrameResponse
│   │
│   └── pkg/              (unchanged)
│
├── web/                                    ← Next.js frontend
│   ├── app/(app)/
│   │   └── tunnels/                        ← NEW: tunnel list, connect instructions, reserved slugs
│   ├── components/
│   │   └── tunnel-status-badge.tsx         ← NEW
│   ├── hooks/
│   │   └── use-tunnels.ts                  ← NEW: polls/streams tunnel connection status
│   └── types/api.ts                        ← + Tunnel type
│
├── docker-compose.yaml
├── Dockerfile                              ← unchanged (agent is a separate distributed binary)
├── .env                                    ← + TUNNEL_PUBLIC_HOST
├── sqlc.yaml
├── Makefile                                ← + build-agent, release-agent targets
└── .air.toml
```

---

## 3. Schema

### 00007 — `tunnels`
```sql
CREATE TABLE tunnels (
    id                    UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    user_id               UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    slug                  TEXT        NOT NULL UNIQUE,
    custom                BOOLEAN     NOT NULL DEFAULT false,     -- reserved slug = paid plan
    status                TEXT        NOT NULL DEFAULT 'inactive', -- active | inactive
    local_port_hint       INT,                                    -- last-seen local port, informational only
    last_connected_at     TIMESTAMPTZ,
    last_disconnected_at  TIMESTAMPTZ
);
ALTER TABLE tunnels
    ADD CONSTRAINT tunnels_status_check
    CHECK (status IN ('active', 'inactive'));
CREATE INDEX idx_tunnels_user_id ON tunnels(user_id);
CREATE INDEX idx_tunnels_slug    ON tunnels(slug);
-- Trigger: update_tunnels_updated_at
```

---

## 4. API Surface Additions

```
WEBSOCKET (API key auth — agent connects with Authorization: Bearer hr_live_...)
  GET    /api/v1/tunnels/connect                Agent handshake; server assigns/resumes slug

PUBLIC
  ANY    /t/{slug}/*                            Proxied to the connected agent for that slug

SESSION-AUTHED
  GET    /api/v1/tunnels                        List tunnel history for user
  POST   /api/v1/tunnels/reserve                Reserve a custom slug (paid plan only)
  DELETE /api/v1/tunnels/{id}                   Revoke a reserved slug

HEALTH
  GET    /health                                + optional active_tunnels count
```

---

## 5. Module Breakdown

### 5.1 `internal/tunnel/types.go`
```go
package tunnel

import (
    "sync"
    "time"

    "github.com/google/uuid"
    "github.com/coder/websocket" // or gorilla/websocket — pick one, document choice in T2
)

type Status string

const (
    StatusActive   Status = "active"
    StatusInactive Status = "inactive"
)

type Tunnel struct {
    ID                  uuid.UUID  `json:"id"`
    CreatedAt           time.Time  `json:"created_at"`
    UserID              uuid.UUID  `json:"user_id"`
    Slug                string     `json:"slug"`
    Custom              bool       `json:"custom"`
    Status              Status     `json:"status"`
    LastConnectedAt     *time.Time `json:"last_connected_at,omitempty"`
    LastDisconnectedAt  *time.Time `json:"last_disconnected_at,omitempty"`
}

type ReserveSlugRequest struct {
    Slug string `json:"slug"` // optional; server generates if empty
}

// FrameRequest is sent server -> agent for each proxied HTTP call.
type FrameRequest struct {
    ID      string              `msgpack:"id"`
    Method  string              `msgpack:"method"`
    Path    string              `msgpack:"path"` // includes query string
    Headers map[string][]string `msgpack:"headers"`
    Body    []byte              `msgpack:"body"`
}

// FrameResponse is sent agent -> server, correlated by ID.
type FrameResponse struct {
    ID         string              `msgpack:"id"`
    StatusCode int                 `msgpack:"status_code"`
    Headers    map[string][]string `msgpack:"headers"`
    Body       []byte              `msgpack:"body"`
    Error      string              `msgpack:"error,omitempty"`
}

// Conn wraps one agent's live WebSocket connection plus its pending-response map.
type Conn struct {
    Slug     string
    WS       *websocket.Conn
    mu       sync.Mutex
    pending  map[string]chan FrameResponse
}
```

### 5.2 `internal/tunnel/registry.go`
```go
package tunnel

import "sync"

// Registry mirrors the pattern already used by sse.broker — in-process,
// keyed fan-out, single-instance for v1.
type Registry struct {
    mu    sync.RWMutex
    conns map[string]*Conn // keyed by slug
}

func NewRegistry() *Registry {
    return &Registry{conns: make(map[string]*Conn)}
}

func (r *Registry) Register(slug string, c *Conn) {
    r.mu.Lock()
    defer r.mu.Unlock()
    r.conns[slug] = c
}

func (r *Registry) Unregister(slug string) {
    r.mu.Lock()
    defer r.mu.Unlock()
    delete(r.conns, slug)
}

func (r *Registry) Get(slug string) (*Conn, bool) {
    r.mu.RLock()
    defer r.mu.RUnlock()
    c, ok := r.conns[slug]
    return c, ok
}
```

### 5.3 `internal/tunnel/service.go` (signatures)
```go
package tunnel

type Service interface {
    CreateEphemeral(userID uuid.UUID) (Tunnel, error)
    ReserveCustom(userID uuid.UUID, requestedSlug string) (Tunnel, error) // plan-gated
    List(userID uuid.UUID) ([]Tunnel, error)
    Revoke(id uuid.UUID) error
    MarkConnected(slug string) error
    MarkDisconnected(slug string) error
}
```

### 5.4 `cmd/agent/main.go` (CLI shape)
```go
// hookrelay login                  -> stores API key in ~/.hookrelay/config.yaml
// hookrelay tunnel 3000             -> ephemeral slug
// hookrelay tunnel 3000 --slug foo  -> reserved slug (requires paid plan)
```

---

## 6. Phased Plan (5 phases → feats → PRs)

**How this plan works:**

- A **phase** (T1–T5) is a milestone with a hard, end-to-end verifiable exit gate ("Done when"). Phases are strictly sequential.
- A **feat** is one agent's unit of work inside a phase, mapping 1:1 to one PR against that phase's integration branch. One feat = one PR = one reviewable diff with proof it works.
- Each feat lists a **scope** (files it owns). No two parallel feats in a phase may share a scope. A feat marked "depends on Feat Tn.x" is sequential — it does not start until that feat's PR is merged.
- Every feat PR must include the **proof block** specified — actual test/command output, not "tests pass."
- The **phase's "Done when"** is a separate integration check run after all that phase's feats are merged.

---

### Phase T1 — Schema + Tunnel CRUD Skeleton (no real proxying yet)
**Goal:** `tunnels` table exists, slugs can be created/listed/revoked via API, no WebSocket or proxy logic yet.

**Feat T1.1 — Migration + sqlc queries**
- Depends on: none
- Scope: `internal/adapters/postgresql/migrations/00007_create_tunnels.sql`, sqlc `queries.sql` additions
- Tasks: write `00007_create_tunnels.sql` with Goose up/down and `updated_at` trigger; sqlc queries `CreateTunnel`, `GetTunnelBySlug`, `ListTunnelsByUser`, `UpdateTunnelStatus`, `DeleteTunnel`; run `make sqlc-gen`.
- Proof required in PR: `goose up`/`goose down` clean run output; `make sqlc-gen` output with zero errors.
- Feat done when: schema is live and reversible, generated query code compiles.

**Feat T1.2 — Tunnel service**
- Depends on: Feat T1.1 merged
- Scope: `internal/tunnel/types.go`, `internal/tunnel/service.go`
- Tasks: `slugGenerate()` (12-char, collision-checked against `idx_tunnels_slug`); `CreateEphemeral(userID)`; `ReserveCustom(userID, requestedSlug)` gated on plan, reusing the existing plan-check helper from `endpoint.service.go`; `Revoke(id)`; `List(userID)`.
- Proof required in PR: test output showing `ReserveCustom` rejecting a free-plan user and succeeding for a paid-plan user against real seeded plan data; a slug-collision test forcing a regeneration.
- Feat done when: the plan gate and collision handling are proven against real DB state, not stubbed.

**Feat T1.3 — CRUD handlers + routes**
- Depends on: Feat T1.2 merged
- Scope: `internal/tunnel/handler.go`, route registration in `cmd/server/api.go`
- Tasks: wire `GET/POST /api/v1/tunnels`, `POST /api/v1/tunnels/reserve`, `DELETE /api/v1/tunnels/{id}` under session auth.
- Proof required in PR: `curl` transcript — reserve on free plan returns 402, reserve on paid plan returns a `Tunnel` with `custom: true`, list returns tunnel history, delete revokes a reserved slug.
- Feat done when: the phase's full "Done when" scenario is demonstrated live against the real API.

**Done when:** `POST /api/v1/tunnels/reserve` on a free-plan account returns 402; on a paid account returns a `Tunnel` with `custom: true`. `GET /api/v1/tunnels` lists tunnel history. `DELETE` revokes a reserved slug.

---

### Phase T2 — WebSocket Handshake + In-Memory Registry
**Goal:** An agent can authenticate and hold open a live WebSocket connection to the server; server tracks which slug maps to which live connection.

**Feat T2.1 — In-memory registry**
- Depends on: none
- Scope: `internal/tunnel/registry.go`
- Tasks: implement `Register`/`Unregister`/`Get` per §5.2, guarded by `sync.RWMutex`.
- Proof required in PR: a concurrent-access test (parallel `Register`/`Get`/`Unregister` calls via `go test -race`) showing no data races and correct final state.
- Feat done when: `-race` passes clean under concurrent load.

**Feat T2.2 — WS handshake handler**
- Depends on: Feat T2.1 merged
- Scope: `internal/tunnel/handler.go` (`GET /api/v1/tunnels/connect` only)
- Tasks: pick and document a WS library choice (`nhooyr.io/websocket` recommended) in the module's README; validate `Authorization: Bearer hr_live_...` via existing `apikey` verification; upgrade to WS; assign or resume a slug; mark `tunnels.status = 'active'`, set `last_connected_at`; reject with 401 on invalid/revoked key, 409 if a reserved slug is already actively connected elsewhere.
- Proof required in PR: a throwaway WS test client transcript connecting successfully, plus a rejected-401 and rejected-409 transcript.
- Feat done when: all three handshake outcomes (accept, 401, 409) are demonstrated against the real registry from T2.1.

**Feat T2.3 — Disconnect lifecycle + heartbeat**
- Depends on: Feat T2.2 merged
- Scope: `internal/tunnel/handler.go` (disconnect/heartbeat logic only)
- Tasks: on WS close (client disconnect, network drop, explicit close), unregister from the registry, set `tunnels.status = 'inactive'`, set `last_disconnected_at`; heartbeat/ping-pong every 30s, timeout-based cleanup if no pong.
- Proof required in PR: a test client connecting, then killed, showing `status` flip to `inactive` in `GET /api/v1/tunnels` within the heartbeat timeout window; a same-slug reconnect resuming correctly.
- Feat done when: the phase's full "Done when" scenario is demonstrated live.

**Done when:** connect with a throwaway WS test client — see `status: active` in `GET /api/v1/tunnels`, kill the connection, see `status: inactive` within the heartbeat timeout window. Reconnecting with the same reserved slug resumes it; a second simultaneous connection attempt on that slug is rejected.

---

### Phase T3 — Wire Protocol (Request/Response Framing)
**Goal:** Define and implement the message format that lets the server send an inbound HTTP request down the WS connection and correlate the agent's response back to the right waiting caller.

**Feat T3.1 — Frame types + encode/decode**
- Depends on: none
- Scope: `internal/tunnel/protocol.go` (types + msgpack encode/decode only)
- Tasks: implement `FrameRequest`/`FrameResponse` per §5.1, msgpack-encoded.
- Proof required in PR: round-trip encode/decode test output for both frame types, including edge cases (empty body, large headers map).
- Feat done when: encode→decode is lossless for both frame types under test.

**Feat T3.2 — Correlation-ID multiplexing + timeout cleanup**
- Depends on: Feat T3.1 merged
- Scope: `internal/tunnel/protocol.go` (dispatch/correlation logic), `internal/tunnel/types.go` (`Conn.pending` map usage)
- Tasks: UUID correlation ID per request; server writes `FrameRequest`, blocks on a per-conn `map[string]chan FrameResponse` (mutex-guarded) for the matching `FrameResponse`; per-request timeout (30s default, configurable) returning 504 and removing the pending-response map entry on timeout; multiplexing so concurrent requests to the same slug don't block each other.
- Proof required in PR: test harness output sending 20 concurrent fake `FrameRequest`s down a mock conn with deliberately out-of-order responses, showing every caller receives the correct matching response; a separate timeout test confirming the map entry is removed with zero leaked goroutines (`goleak` or `runtime.NumGoroutine()` before/after).
- Feat done when: both the multiplexing proof and the leak-free timeout proof pass under test — this is the correctness-critical feat of the phase and gets the most scrutiny.

**Done when:** a test harness sends 20 concurrent fake `FrameRequest`s down a mock conn with deliberately out-of-order responses, and every caller receives the correct matching `FrameResponse`. A separate test confirms a request with no response is cleaned up after timeout with zero leaked goroutines (verified via `runtime.NumGoroutine()` before/after or `goleak`).

---

### Phase T4 — Public Proxy Route
**Goal:** `https://tunnel.hookrelay.dev/t/{slug}/*` actually reaches whatever's running on the agent's local port and streams the real response back.

**Feat T4.1 — Server-side proxy handler**
- Depends on: Phase T2 and Phase T3 merged; parallel-safe with Feat T4.2 — different binaries/files
- Scope: `internal/tunnel/handler.go` (`ANY /t/{slug}/*` only)
- Tasks: look up `slug` in the registry, 404 if no live connection; build a `FrameRequest` from the incoming `*http.Request` (method, path + query, headers, fully-read body); send over the conn; await the correlated `FrameResponse`; write status/headers/body to the `http.ResponseWriter`; enforce max request body size (413, not silent truncation); strip/rewrite hop-by-hop headers (`Connection`, `Transfer-Encoding`, etc.).
- Proof required in PR: test output against a mock agent connection showing correct status/header/body pass-through, a 413 on oversized body, and hop-by-hop headers absent from the response.
- Feat done when: all three cases are demonstrated against a mock conn (real end-to-end proof comes at the phase gate once T4.2 is merged).

**Feat T4.2 — Agent-side proxy**
- Depends on: Phase T3 merged; parallel-safe with Feat T4.1 — different binary (`cmd/agent`), no shared files
- Scope: `cmd/agent/proxy.go`
- Tasks: receive `FrameRequest`, issue the actual `http.Client` call to `http://localhost:{port}{path}`, build `FrameResponse`, send back over the WS conn; return a clean error frame (not a panic) when the local port refuses the connection.
- Proof required in PR: test output against a local test server showing a `FrameRequest` correctly forwarded and the real response captured into a `FrameResponse`, plus a refused-connection case producing a clean error frame.
- Feat done when: both the success and refused-connection paths are demonstrated against a real local server.

**Feat T4.3 — End-to-end wiring + error paths**
- Depends on: Feat T4.1 and Feat T4.2 merged
- Scope: integration glue only — no new files, connects T4.1 and T4.2 through a real WS connection instead of mocks
- Tasks: confirm 502/504 (not a panic or hang) when the agent is connected but the local port refuses, or the agent errors mid-request; confirm `Content-Type`, custom headers, status codes, and both JSON and form-encoded bodies round-trip correctly end to end.
- Proof required in PR: `curl` transcripts for GET, POST-with-JSON-body, and POST-with-form-body against a real local server through a real connected agent, plus a kill-local-server-mid-session transcript showing 502 instead of a hang.
- Feat done when: the phase's full "Done when" scenario is demonstrated live, not against mocks.

**Done when:** run a local `python -m http.server 3000` or any local server, connect a minimal test agent, `curl https://tunnel.hookrelay.dev/t/{slug}/anything` and get back exactly what the local server would have returned — verified for GET, POST-with-JSON-body, and POST-with-form-body. Killing the local server mid-session and hitting the tunnel again returns 502, not a hang.

---

### Phase T5 — CLI Agent Polish, Reconnect, Deploy
**Goal:** `hookrelay tunnel <port>` is a real, distributable CLI with resilient reconnect behavior, and the whole feature is deploy-ready.

**Feat T5.1 — CLI entry + auth config**
- Depends on: none (parallel-safe with T5.2, T5.3, T5.4 — different files)
- Scope: `cmd/agent/main.go`, `cmd/agent/config.go`
- Tasks: real CLI parsing (`hookrelay tunnel 3000 [--slug custom-name]`); `hookrelay login` writes the API key to `~/.hookrelay/config.yaml`; print the assigned public URL on connect (`Forwarding https://tunnel.hookrelay.dev/t/abc123 -> localhost:3000`).
- Proof required in PR: terminal transcript of `hookrelay login` then `hookrelay tunnel 3000` printing the expected forwarding line.
- Feat done when: the CLI UX matches the ngrok-familiar output format shown.

**Feat T5.2 — Reconnect/backoff loop**
- Depends on: none (parallel-safe with T5.1, T5.3, T5.4 — different file)
- Scope: `cmd/agent/connect.go`
- Tasks: exponential backoff reconnect on unexpected WS drop; distinguish clean exit (unregister, no reconnect) from unexpected drop (retry with capped backoff).
- Proof required in PR: transcript of killing the network mid-session and observing the backoff retry sequence in logs, then a successful reconnect once network returns.
- Feat done when: both the clean-exit and unexpected-drop paths are demonstrated.

**Feat T5.3 — Build/release tooling**
- Depends on: none (parallel-safe with T5.1, T5.2, T5.4 — different files)
- Scope: `Makefile` additions (`build-agent`, `release-agent`)
- Tasks: cross-compile for darwin/linux/windows, amd64/arm64; confirm the server `Dockerfile` is unaffected (agent is a separate distributed binary).
- Proof required in PR: `make build-agent` output showing binaries produced for each target platform.
- Feat done when: all target platform binaries build successfully.

**Feat T5.4 — Health endpoint tunnel count**
- Depends on: none (parallel-safe with T5.1, T5.2, T5.3 — different file)
- Scope: health handler (wherever `GET /health` lives)
- Tasks: report active tunnel count from the registry.
- Proof required in PR: `curl /health` output showing the count matching a known number of live test connections.
- Feat done when: the count is proven accurate against real registry state.

**Feat T5.5 — Load test + reconnect proof**
- Depends on: Feat T5.1, T5.2, T5.3, T5.4 merged
- Scope: none (verification pass, no new production code)
- Tasks: download the built binary fresh, run the full `login` → `tunnel` → kill-network → reconnect scenario; load-test N concurrent tunnels with concurrent requests each, checking for registry contention or goroutine leaks (reuse the `goleak`-style check from T3.2).
- Proof required in PR: the full fresh-binary reconnect transcript, plus load test results with goroutine counts before/after showing no leaks across 10+ simultaneous tunnels.
- Feat done when: the phase's full "Done when" scenario is demonstrated end to end on a freshly downloaded binary, not the dev build.

**Done when:** download the built binary fresh, `hookrelay login`, `hookrelay tunnel 3000` → get a public URL → kill wifi for 10s → agent reconnects automatically without a new slug (within grace period) → tunnel still proxies correctly afterward. Load test with 10+ simultaneous tunnels shows no leaked goroutines or registry corruption.

---

## 7. Known Limitations (deliberate v1 scope cuts, not oversights)

- **Single-instance registry.** If the server ever runs on more than one process/instance, tunnel traffic must be sticky-routed to whichever instance holds the agent's WS connection, or the registry needs to move to a shared backend (Redis pub/sub relay). Not needed at current scale.
- **Buffered, not streaming.** Large file uploads/downloads or long-lived streaming responses through a tunnel are out of scope until a v2 pass on the wire protocol.
- **Path-based routing, not subdomains.** `tunnel.hookrelay.dev/t/{slug}` rather than `{slug}.hookrelay.dev` — revisit only if the vanity-URL feel becomes a real product requirement, since it needs wildcard TLS (DNS-01).

---

## 8. Environment Variables (additions)

```env
# Tunnel
TUNNEL_PUBLIC_HOST=tunnel.hookrelay.dev
TUNNEL_MAX_BODY_BYTES=10485760      # 10MB default cap, v1 buffered mode
TUNNEL_REQUEST_TIMEOUT_SECONDS=30
TUNNEL_HEARTBEAT_INTERVAL_SECONDS=30
```
