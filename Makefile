.PHONY: dev build migrate-up migrate-down sqlc-gen templ-gen docker-up docker-down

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

templ-gen:
	templ generate ./templates/...

web-dev:
	cd web && npm run dev

web-build:
	cd web && npm run build