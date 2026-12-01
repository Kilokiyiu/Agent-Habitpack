# Rust + Axum stack

Rust 1.80+ HTTP service with Axum, tokio, sqlx, and tracing. Layered errors with `thiserror`. Compile-time-checked queries via sqlx macros.

## Files

| File | Tool |
|---|---|
| [`AGENTS.md`](./AGENTS.md) | Universal |

## Opinionated choices

- Axum, not Actix or Rocket
- sqlx (compile-time queries), not Diesel
- `thiserror` for typed errors, `anyhow` only at the boundary
