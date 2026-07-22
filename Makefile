.PHONY: dev build migrate-up migrate-down sqlc-gen docker-up docker-down web-dev web-build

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
	goose -dir internal/adapters/postgresql/migrations up

migrate-down:
	GOOSE_DRIVER=postgres GOOSE_DBSTRING=$(DATABASE_URL) \
	goose -dir internal/adapters/postgresql/migrations down

sqlc-gen:
	sqlc generate

web-dev:
	cd web && npm run dev

web-build:
	cd web && npm run build