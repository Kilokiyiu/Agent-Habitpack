# Rust + Axum — Agent Guide

Rust 1.80+, Axum 0.7+, tokio, sqlx with PostgreSQL, tracing for observability.

## Quick commands

- Build: `cargo build`
- Run: `cargo run --bin api`
- Test all: `cargo test`
- Test one: `cargo test test_create_user -- --nocapture`
- Format: `cargo fmt`
- Lint: `cargo clippy --all-targets --all-features -- -D warnings`
- Check (fast): `cargo check`
- Migrations: `sqlx migrate run` / `sqlx migrate add <name>`
- DB prepare (offline mode): `cargo sqlx prepare`

## Project structure

```
src/
  main.rs               # Bootstrap, tracing setup
  config.rs             # env via figment or envy
  app.rs                # Router construction (used by tests)
  routes/
    mod.rs
    <resource>.rs       # Handler functions
  services/
    mod.rs
    <resource>.rs       # Business logic, returns Result<T, AppError>
  repo/
    mod.rs
    <resource>.rs       # sqlx queries
  domain/               # Plain types, errors
  middleware/
migrations/
tests/                  # Integration tests
```

## Conventions

1. **`Result` everywhere.** No `unwrap()` in non-test code. No `panic!` outside main bootstrap.
2. **One error type per layer**: `RepoError`, `ServiceError`, `AppError`. Convert with `From` impls.
3. **State via Axum extractor**: `State<AppState>` containing `PgPool`, config, etc.
4. **Tracing instrumented** on every async fn that does I/O (`#[tracing::instrument]`).

## Routing pattern

```rust
let router = Router::new()
    .route("/users/:id", get(routes::users::get_user))
    .route("/users", post(routes::users::create_user))
    .with_state(state)
    .layer(middleware_stack());
```

Build the router in `app.rs` so tests can spin up the same router with a test pool.

## Handlers

- Take extractors as arguments
- Return `Result<Json<T>, AppError>`
- `AppError` implements `IntoResponse` to map domain errors to HTTP status
- Validate with `validator` crate or hand-rolled — keep validation logic inside the request struct

## Database

- `sqlx::query!` and `sqlx::query_as!` for compile-time-checked queries
- Run `cargo sqlx prepare` before pushing — the offline cache is checked into git
- Use `Pool<Postgres>` cloned around (it's an `Arc` internally)
- Transactions via `pool.begin().await` + explicit commit/rollback

## Errors

```rust
#[derive(Debug, thiserror::Error)]
pub enum AppError {
    #[error("not found")]
    NotFound,
    #[error("validation: {0}")]
    Validation(String),
    #[error("internal")]
    Internal(#[from] anyhow::Error),
}

impl IntoResponse for AppError { /* map to status codes */ }
```

`thiserror` for error types. `anyhow` only at the boundary where you genuinely don't care about the variant.

## Testing

- Integration tests in `tests/` — they get the real router via `app::build_router`
- Spin up a Postgres test container or use `sqlx::PgPool` with a unique schema per test
- Unit tests in `#[cfg(test)] mod tests` blocks for pure functions
- `tower::ServiceExt` to call the router without a real HTTP server

## Patterns we follow

- `tracing::instrument` with `skip(self)` on methods that take large state
- Newtype pattern for IDs (`UserId(Uuid)` not raw `Uuid`) to prevent ID confusion
- `Arc<dyn Trait>` only when the trait is genuinely needed; prefer concrete types

## Patterns we avoid

- **`unwrap()` and `expect()`** outside main bootstrap and tests
- **`async-trait`** when the function can return a concrete future type
- **`Box<dyn Error>`** as the error type — use a proper enum
- **Holding the same `MutexGuard` across `.await`** — common deadlock source

## Common pitfalls

- **`Send` bounds**: forgetting to make a future `Send` blocks Axum from spawning it. Usually caused by an `Rc` or non-`Send` value held across an `await`.
- **sqlx offline mode**: forgetting to `cargo sqlx prepare` after a query change breaks CI but works locally.
- **Tracing context lost across `tokio::spawn`**: use `tracing::Instrument` to propagate.

## Out of scope

- Don't add Actix or Rocket. Axum is the framework.
- Don't introduce Diesel — sqlx is the ORM-equivalent.
- Don't use `tokio::main` flavors other than the default multi-threaded.
