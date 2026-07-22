-- name: CreateUser :one
INSERT INTO users (
  name,
  email,
  password,
  plan
) VALUES (
  $1, $2, $3, $4
)
RETURNING id, name, email, plan, created_at, updated_at;

-- name: GetUserByID :one
SELECT id, name, email, password, plan, created_at, updated_at
FROM users
WHERE id = $1
LIMIT 1;

-- name: GetUserByEmail :one
SELECT id, name, email, password, plan, created_at, updated_at
FROM users
WHERE email = $1
LIMIT 1;

-- name: UpdateUser :one
UPDATE users
SET
  name     = COALESCE(sqlc.narg('name'),     name),
  email    = COALESCE(sqlc.narg('email'),    email),
  password = COALESCE(sqlc.narg('password'), password)
WHERE id = sqlc.arg('id')
RETURNING id, name, email, plan, updated_at;

-- name: UpdateUserPlan :one
UPDATE users
SET plan = $2
WHERE id = $1
RETURNING id, plan, updated_at;

-- name: DeleteUser :exec
DELETE FROM users
WHERE id = $1;

-- name: CreateEndpoint :one
INSERT INTO endpoints (
  user_id,
  slug,
  name
) VALUES (
  $1, $2, $3
)
RETURNING *;

-- name: GetEndpointByID :one
SELECT id, user_id, slug, name, created_at, updated_at
FROM endpoints
WHERE id = $1
LIMIT 1;

-- name: GetEndpointBySlug :one
SELECT id, user_id, slug, name, created_at, updated_at
FROM endpoints
WHERE slug = $1
LIMIT 1;

-- name: GetEndpointByIDAndUserID :one
-- Use this when the caller must own the endpoint (auth guard at query level)
SELECT id, user_id, slug, name, created_at, updated_at
FROM endpoints
WHERE id = $1
AND user_id = $2
LIMIT 1;

-- name: ListEndpointsByUserID :many
SELECT id, user_id, slug, name, created_at, updated_at
FROM endpoints
WHERE user_id = $1
ORDER BY created_at DESC;

-- name: CountEndpointsByUserID :one
SELECT COUNT(*)
FROM endpoints
WHERE user_id = $1;

-- name: UpdateEndpointName :one
UPDATE endpoints
SET name = $2
WHERE id = $1
AND user_id = $3
RETURNING id, slug, name, updated_at;

-- name: DeleteEndpoint :exec
DELETE FROM endpoints
WHERE id = $1
AND user_id = $2;

-- name: InsertEvent :one
INSERT INTO events (
    endpoint_id, method, headers, body, raw_body, source_ip
) VALUES (
    $1, $2, $3, $4, $5, $6
)
RETURNING id, received_at, endpoint_id, method, headers, body, raw_body, source_ip;

-- name: GetEventByID :one
SELECT id, endpoint_id, method, headers, body, raw_body, source_ip, received_at
FROM events
WHERE id = $1
LIMIT 1;

-- name: GetEventByIDAndEndpointID :one
-- Ownership check: confirms event belongs to the given endpoint
SELECT id, endpoint_id, method, headers, body, raw_body, source_ip, received_at
FROM events
WHERE id          = $1
  AND endpoint_id = $2
LIMIT 1;

-- name: ListEventsByEndpointID :many
-- $2 = retention_days (from plan limits: 7, 30, 90, 365)
-- $3 = limit, $4 = offset
SELECT id, endpoint_id, method, headers, body, raw_body, source_ip, received_at
FROM events
WHERE endpoint_id = $1
  AND received_at > NOW() - ($2::int * INTERVAL '1 day')
ORDER BY received_at DESC
LIMIT  $3
OFFSET $4;

-- name: CountEventsByEndpointID :one
SELECT COUNT(*)
FROM events
WHERE endpoint_id = $1
  AND received_at > NOW() - ($2::int * INTERVAL '1 day');

-- name: CountEventsThisMonthByUserID :one
-- Used to enforce the plan events/month quota before accepting a new webhook
SELECT COUNT(*)
FROM events e
JOIN endpoints ep ON ep.id = e.endpoint_id
WHERE ep.user_id  = $1
  AND e.received_at >= DATE_TRUNC('month', NOW());

-- name: DeleteEventsByEndpointID :exec
DELETE FROM events
WHERE endpoint_id = $1;

-- name: DeleteExpiredEvents :exec
-- Run this periodically as a cleanup job
-- $1 = retention_days threshold (use the most generous plan to avoid over-deleting)
DELETE FROM events
WHERE received_at < NOW() - ($1::int * INTERVAL '1 day');

-- name: InsertReplay :one
INSERT INTO replays (
    event_id,
    target_url,
    modified_body,
    status
) VALUES (
    $1, $2, $3, 'pending'
)
RETURNING *;

-- name: GetReplayByID :one
SELECT id, event_id, target_url, modified_body, status,
       status_code, response_body, duration_ms, error, created_at, updated_at
FROM replays
WHERE id = $1
LIMIT 1;

-- name: ListReplaysByEventID :many
SELECT id, event_id, target_url, modified_body, status,
       status_code, response_body, duration_ms, error, created_at, updated_at
FROM replays
WHERE event_id = $1
ORDER BY created_at DESC;

-- name: UpdateReplaySuccess :one
-- Called by the Asynq worker on a successful HTTP response
UPDATE replays
SET
    status        = 'success',
    status_code   = $2,
    response_body = $3,
    duration_ms   = $4
WHERE id = $1
RETURNING *;

-- name: UpdateReplayFailed :one
-- Called by the Asynq worker on a non-2xx response
UPDATE replays
SET
    status        = 'failed',
    status_code   = $2,
    response_body = $3,
    duration_ms   = $4
WHERE id = $1
RETURNING *;

-- name: UpdateReplayError :one
-- Called by the Asynq worker on network/timeout failure (no status code)
UPDATE replays
SET
    status      = $2,
    error       = $3,
    duration_ms = $4
WHERE id = $1
RETURNING *;

-- name: DeleteReplaysByEventID :exec
DELETE FROM replays
WHERE event_id = $1;

-- name: CreateScenario :one
INSERT INTO scenarios (
    endpoint_id,
    name,
    description,
    payload,
    headers
) VALUES (
    $1, $2, $3, $4, $5
)
RETURNING *;

-- name: GetScenarioByID :one
SELECT id, endpoint_id, name, description, payload, headers, created_at, updated_at
FROM scenarios
WHERE id = $1
LIMIT 1;

-- name: GetScenarioByIDAndEndpointID :one
-- Ownership check — confirms the scenario belongs to the given endpoint
SELECT id, endpoint_id, name, description, payload, headers, created_at, updated_at
FROM scenarios
WHERE id          = $1
  AND endpoint_id = $2
LIMIT 1;

-- name: ListScenariosByEndpointID :many
SELECT id, endpoint_id, name, description, payload, headers, created_at, updated_at
FROM scenarios
WHERE endpoint_id = $1
ORDER BY created_at ASC;

-- name: CountScenariosByEndpointID :one
SELECT COUNT(*)
FROM scenarios
WHERE endpoint_id = $1;

-- name: UpdateScenario :one
UPDATE scenarios
SET
    name        = COALESCE(sqlc.narg('name'),        name),
    description = COALESCE(sqlc.narg('description'), description),
    payload     = COALESCE(sqlc.narg('payload'),     payload),
    headers     = COALESCE(sqlc.narg('headers'),     headers)
WHERE id          = sqlc.arg('id')
  AND endpoint_id = sqlc.arg('endpoint_id')
RETURNING *;

-- name: DeleteScenario :exec
DELETE FROM scenarios
WHERE id          = $1
  AND endpoint_id = $2;

-- name: DeleteScenariosByEndpointID :exec
DELETE FROM scenarios
WHERE endpoint_id = $1;

-- name: CreateAPIKey :one
INSERT INTO api_keys (
    user_id,
    name,
    prefix,
    key_hash
) VALUES (
    $1, $2, $3, $4
)
RETURNING id, user_id, name, prefix, last_used, created_at;

-- name: GetAPIKeysByPrefix :many
-- Step 1 of verification: narrow candidates by plain-text prefix
-- Then bcrypt.CompareHashAndPassword each candidate in Go (usually just 1)
SELECT id, user_id, name, prefix, key_hash, last_used, created_at
FROM api_keys
WHERE prefix = $1;

-- name: GetAPIKeyByID :one
SELECT id, user_id, name, prefix, last_used, created_at
FROM api_keys
WHERE id = $1
LIMIT 1;

-- name: ListAPIKeysByUserID :many
-- Never return key_hash in list views
SELECT id, user_id, name, prefix, last_used, created_at
FROM api_keys
WHERE user_id = $1
ORDER BY created_at DESC;

-- name: UpdateAPIKeyLastUsed :exec
UPDATE api_keys
SET last_used = NOW()
WHERE id = $1;

-- name: DeleteAPIKey :exec
DELETE FROM api_keys
WHERE id      = $1
  AND user_id = $2;

-- name: DeleteAllAPIKeysByUserID :exec
DELETE FROM api_keys
WHERE user_id = $1;

-- name: CreateTunnel :one
INSERT INTO tunnels (
    user_id,
    slug,
    custom
) VALUES (
    $1, $2, $3
)
RETURNING *;

-- name: GetTunnelBySlug :one
SELECT id, created_at, updated_at, user_id, slug, custom, status,
       local_port_hint, last_connected_at, last_disconnected_at
FROM tunnels
WHERE slug = $1
LIMIT 1;

-- name: GetTunnelByID :one
SELECT id, created_at, updated_at, user_id, slug, custom, status,
       local_port_hint, last_connected_at, last_disconnected_at
FROM tunnels
WHERE id = $1
LIMIT 1;

-- name: ListTunnelsByUser :many
SELECT id, created_at, updated_at, user_id, slug, custom, status,
       local_port_hint, last_connected_at, last_disconnected_at
FROM tunnels
WHERE user_id = $1
ORDER BY created_at DESC;

-- name: UpdateTunnelStatus :one
UPDATE tunnels
SET status = $2
WHERE id = $1
RETURNING id, status, updated_at;

-- name: UpdateTunnelConnected :one
UPDATE tunnels
SET status            = 'active',
    local_port_hint   = $2,
    last_connected_at = NOW()
WHERE id = $1
RETURNING id, status, local_port_hint, last_connected_at, updated_at;

-- name: UpdateTunnelDisconnected :one
UPDATE tunnels
SET status               = 'inactive',
    last_disconnected_at = NOW()
WHERE id = $1
RETURNING id, status, last_disconnected_at, updated_at;

-- name: DeleteTunnel :exec
DELETE FROM tunnels
WHERE id      = $1
  AND user_id = $2;

-- name: DeleteAllTunnelsByUserID :exec
DELETE FROM tunnels
WHERE user_id = $1;