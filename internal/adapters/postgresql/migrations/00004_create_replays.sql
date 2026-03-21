-- +goose Up
CREATE TABLE replays (
    id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    event_id       UUID        NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    target_url     TEXT        NOT NULL,
    modified_body  JSONB,
    status         TEXT        NOT NULL DEFAULT 'pending',
    status_code    INT,
    response_body  TEXT,
    duration_ms    INT,
    error          TEXT
);

-- CONSTRAINT: status must be a known value
ALTER TABLE replays
    ADD CONSTRAINT replays_status_check
    CHECK (status IN ('pending', 'success', 'failed', 'timeout'));

CREATE INDEX idx_replays_event_id   ON replays(event_id);
CREATE INDEX idx_replays_created_at ON replays(created_at DESC);

CREATE TRIGGER update_replays_updated_at
    BEFORE UPDATE ON replays
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();

-- +goose Down
DROP TRIGGER IF EXISTS update_replays_updated_at ON replays;
DROP INDEX  IF EXISTS idx_replays_created_at;
DROP INDEX  IF EXISTS idx_replays_event_id;
DROP TABLE  IF EXISTS replays;