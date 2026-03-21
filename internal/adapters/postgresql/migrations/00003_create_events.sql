-- +goose Up
CREATE TABLE events (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    endpoint_id UUID        NOT NULL REFERENCES endpoints(id) ON DELETE CASCADE,
    method      TEXT        NOT NULL,
    headers     JSONB       NOT NULL DEFAULT '{}',
    body        JSONB,
    raw_body    TEXT,
    source_ip   TEXT        NOT NULL DEFAULT ''
);

-- Primary access pattern: all events for an endpoint, newest first
CREATE INDEX idx_events_endpoint_received ON events(endpoint_id, received_at DESC);

-- Plan retention filter — range scan on received_at
CREATE INDEX idx_events_received_at ON events(received_at DESC);

-- +goose Down
DROP INDEX IF EXISTS idx_events_received_at;
DROP INDEX IF EXISTS idx_events_endpoint_received;
DROP TABLE IF EXISTS events;