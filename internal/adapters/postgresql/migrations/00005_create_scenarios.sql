-- +goose Up
CREATE TABLE scenarios (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    endpoint_id UUID        NOT NULL REFERENCES endpoints(id) ON DELETE CASCADE,
    name        TEXT        NOT NULL,
    description TEXT        NOT NULL DEFAULT '',
    payload     JSONB       NOT NULL DEFAULT '{}',
    headers     JSONB       NOT NULL DEFAULT '{}'
);

CREATE INDEX idx_scenarios_endpoint_id ON scenarios(endpoint_id);

CREATE TRIGGER update_scenarios_updated_at
    BEFORE UPDATE ON scenarios
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();

-- +goose Down
DROP TRIGGER IF EXISTS update_scenarios_updated_at ON scenarios;
DROP INDEX  IF EXISTS idx_scenarios_endpoint_id;
DROP TABLE  IF EXISTS scenarios;