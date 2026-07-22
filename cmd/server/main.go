package main

import (
	"context"
	"log/slog"
	"os"

	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/pkg/env"
	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/tunnel"
	"github.com/hibiken/asynq"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/joho/godotenv"
	"github.com/redis/go-redis/v9"
)

func main() {
	_ = godotenv.Load()
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	port := env.GetString("PORT", "8080")
	cfg := config{
		addr: ":" + port,
		db: dbConfig{
			dsn: env.GetString("DATABASE_URL", ""),
		},
		redis: redisConfig{
			addr:     env.GetString("REDIS_ADDR", "localhost:6379"),
			password: env.GetString("REDIS_PASSWORD", ""),
		},
		frontendURL: env.GetString("FRONTEND_URL", "http://localhost:3000"),
		polar: polarConfig{
			accessToken:    env.GetString("POLAR_ACCESS_TOKEN", ""),
			webhookSecret:  env.GetString("POLAR_WEBHOOK_SECRET", ""),
			productBuilder: env.GetString("POLAR_PRODUCT_BUILDER", ""),
			productTeam:    env.GetString("POLAR_PRODUCT_TEAM", ""),
			productPro:     env.GetString("POLAR_PRODUCT_PRO", ""),
		},
		flutterwave: flutterwaveConfig{
			secretKey:      env.GetString("FLW_SECRET_KEY", ""),
			secretHash:     env.GetString("FLW_SECRET_HASH", ""),
			productBuilder: env.GetString("FLW_PRODUCT_BUILDER", ""),
			productTeam:    env.GetString("FLW_PRODUCT_TEAM", ""),
			productPro:     env.GetString("FLW_PRODUCT_PRO", ""),
		},
		tunnel: tunnelConfig{
			heartbeatIntervalSeconds: env.GetInt("TUNNEL_HEARTBEAT_INTERVAL_SECONDS", 30),
			maxBodyBytes:             env.GetInt("TUNNEL_MAX_BODY_BYTES", 10485760),
			requestTimeoutSeconds:    env.GetInt("TUNNEL_REQUEST_TIMEOUT_SECONDS", 30),
		},
	}

	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	slog.SetDefault(logger)

	// Postgres pool — use simple protocol for PgBouncer/Render compatibility
	poolCfg, err := pgxpool.ParseConfig(cfg.db.dsn)
	if err != nil {
		logger.Error("unable to parse database URL", "error", err)
		os.Exit(1)
	}
	poolCfg.ConnConfig.DefaultQueryExecMode = pgx.QueryExecModeSimpleProtocol

	pool, err := pgxpool.NewWithConfig(ctx, poolCfg)
	if err != nil {
		logger.Error("unable to connect to database pool", "error", err)
		os.Exit(1)
	}
	defer pool.Close()
	logger.Info("database connection pool established")

	// Redis client (for sessions)
	rdb := redis.NewClient(&redis.Options{
		Addr:     cfg.redis.addr,
		Password: cfg.redis.password, 
	})
	if err := rdb.Ping(ctx).Err(); err != nil {
		logger.Error("unable to connect to redis", "error", err)
		os.Exit(1)
	}
	defer rdb.Close()
	logger.Info("redis connection established")

	// Asynq client (for enqueuing replay jobs)
	asynqRedisOpt := asynq.RedisClientOpt{
		Addr:     cfg.redis.addr,
		Password: cfg.redis.password,
	}
	asynqClient := asynq.NewClient(asynqRedisOpt)
	defer asynqClient.Close()

	tunnelRegistry := tunnel.NewRegistry()

	api := application{
		config:         cfg,
		db:             pool,
		redis:          rdb,
		asynqClient:    asynqClient,
		asynqRedis:     asynqRedisOpt,
		logger:         logger,
		tunnelRegistry: tunnelRegistry,
	}
	
	logger.Info("server starting", "addr", cfg.addr)
	if err := api.run(api.mount()); err != nil {
		logger.Error("server crashed", "error", err)
		os.Exit(1)
	}
}
