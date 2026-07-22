.PHONY: dev build build-agent release-agent migrate-up migrate-down sqlc-gen docker-up docker-down web-dev web-build

dev:
	air -c .air.toml

build:
	go build -o bin/server ./cmd/server

AGENT_VERSION ?= $(shell git describe --tags --always --dirty 2>/dev/null || echo dev)
AGENT_COMMIT  ?= $(shell git rev-parse --short HEAD 2>/dev/null || echo none)
AGENT_LDFLAGS  = -s -w -X main.version=$(AGENT_VERSION) -X main.commit=$(AGENT_COMMIT)

build-agent:
	go build -ldflags="$(AGENT_LDFLAGS)" -o bin/agent/hookrelay-agent ./cmd/agent

AGENT_PLATFORMS = darwin/amd64 darwin/arm64 linux/amd64 linux/arm64 windows/amd64 windows/arm64

release-agent:
	@rm -rf bin/agent/release
	@mkdir -p bin/agent/release
	@for platform in $(AGENT_PLATFORMS); do \
		os=$$(echo $$platform | cut -d/ -f1); \
		arch=$$(echo $$platform | cut -d/ -f2); \
		output="bin/agent/release/hookrelay-agent-$$os-$$arch"; \
		if [ "$$os" = "windows" ]; then output="$$output.exe"; fi; \
		echo "building $$os/$$arch -> $$output"; \
		GOOS=$$os GOARCH=$$arch CGO_ENABLED=0 go build -ldflags="$(AGENT_LDFLAGS)" -o $$output ./cmd/agent; \
	done
	@echo ""
	@echo "release build complete:"
	@ls -lh bin/agent/release/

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