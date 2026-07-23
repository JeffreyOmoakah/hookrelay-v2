-- +goose Up
CREATE TABLE tunnels (
    id                    UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    user_id               UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    slug                  TEXT        NOT NULL UNIQUE,
    custom                BOOLEAN     NOT NULL DEFAULT false,
    status                TEXT        NOT NULL DEFAULT 'inactive',
    local_port_hint       INT,
    last_connected_at     TIMESTAMPTZ,
    last_disconnected_at  TIMESTAMPTZ
);

ALTER TABLE tunnels
    ADD CONSTRAINT tunnels_status_check
    CHECK (status IN ('active', 'inactive'));

CREATE INDEX idx_tunnels_user_id ON tunnels(user_id);
CREATE INDEX idx_tunnels_slug    ON tunnels(slug);

CREATE TRIGGER update_tunnels_updated_at
    BEFORE UPDATE ON tunnels
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();

-- +goose Down
DROP TRIGGER IF EXISTS update_tunnels_updated_at ON tunnels;
DROP INDEX  IF EXISTS idx_tunnels_slug;
DROP INDEX  IF EXISTS idx_tunnels_user_id;
DROP TABLE  IF EXISTS tunnels;
