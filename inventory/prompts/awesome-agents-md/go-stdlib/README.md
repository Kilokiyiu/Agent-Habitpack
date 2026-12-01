# Go stdlib HTTP service

Go 1.22+ HTTP service using only the standard library, plus pgx/v5 for Postgres. No frameworks. Standard layout (`cmd/`, `internal/`). Errors as values.

## Files

| File | Tool |
|---|---|
| [`AGENTS.md`](./AGENTS.md) | Universal |

## Opinionated choices

- Stdlib `net/http` + Go 1.22 mux patterns, not gin/echo/fiber/chi
- pgx/v5 directly, not GORM or sqlx
- `log/slog` for structured logging
