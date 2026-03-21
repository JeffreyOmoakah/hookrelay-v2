-- +goose Up
CREATE TABLE endpoints (
    id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    user_id    UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    slug       TEXT        NOT NULL UNIQUE,
    name       TEXT        NOT NULL
);

CREATE INDEX idx_endpoints_user_id ON endpoints(user_id);
CREATE INDEX idx_endpoints_slug    ON endpoints(slug);

CREATE TRIGGER update_endpoints_updated_at
    BEFORE UPDATE ON endpoints
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();

-- +goose Down
DROP TRIGGER IF EXISTS update_endpoints_updated_at ON endpoints;
DROP INDEX  IF EXISTS idx_endpoints_slug;
DROP INDEX  IF EXISTS idx_endpoints_user_id;
DROP TABLE  IF EXISTS endpoints;