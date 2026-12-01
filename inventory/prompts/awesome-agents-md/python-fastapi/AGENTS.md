# FastAPI — Agent Guide

This is a Python 3.12 FastAPI application using SQLAlchemy 2.0 (async), Alembic for migrations, Pydantic v2, and uv for dependency management.

## Quick commands

- Install dependencies: `uv sync`
- Add a dependency: `uv add <package>`
- Run dev server: `uv run uvicorn app.main:app --reload`
- Run all tests: `uv run pytest`
- Run a single test: `uv run pytest tests/test_users.py::test_create_user -v`
- Run with coverage: `uv run pytest --cov=app --cov-report=term-missing`
- Lint: `uv run ruff check .`
- Format: `uv run ruff format .`
- Typecheck: `uv run mypy app`
- Migration (autogenerate): `uv run alembic revision --autogenerate -m "description"`
- Migration (apply): `uv run alembic upgrade head`

## Project structure

```
app/
  main.py             # FastAPI app + middleware setup
  config.py           # Pydantic Settings
  api/
    deps.py           # Shared dependencies (auth, db session)
    v1/
      <resource>.py   # Route handlers grouped by resource
  models/             # SQLAlchemy ORM models
  schemas/            # Pydantic request/response schemas
  services/           # Business logic — pure functions, no FastAPI imports
  db/
    base.py           # async engine, session factory
    migrations/       # Alembic
  core/
    security.py       # JWT, password hashing
tests/
  conftest.py         # Shared fixtures
  test_<resource>.py
```

## Architectural rules

1. **Routes are thin.** Handlers do: parse → call service → return. No business logic.
2. **Services are pure.** A service function takes a session + inputs, returns models or raises domain exceptions. Services never import FastAPI.
3. **Schemas are the API contract.** Pydantic models in `schemas/` define what comes in and goes out. Do not return ORM models directly — convert via `.model_validate(orm_obj)`.
4. **Dependencies are the only place to read auth/session.** Use `Depends(get_current_user)` rather than reading the request inside handlers.

## Async everywhere

- `async def` for every route handler
- SQLAlchemy 2.0 async session (`AsyncSession`)
- Use `httpx.AsyncClient` for outbound HTTP, never `requests`
- Don't mix sync ORM calls into async handlers — they block the event loop

## Pydantic v2 idioms

- `model_config = ConfigDict(from_attributes=True)` for ORM-to-schema conversion
- Use `Annotated[..., Field(...)]` for validation, not `Field(...)` as default
- Discriminated unions via `Field(discriminator=...)` for polymorphic responses
- `model_dump()` not `.dict()`; `model_validate()` not `.parse_obj()`

## Database conventions

- Snake_case table and column names
- Singular table names (`user`, not `users`) — adjust if your team prefers plural, but be consistent
- Foreign keys named `<table>_id`
- Always `index=True` on FK columns
- Soft deletes via `deleted_at` timestamp; hard deletes only when GDPR requires
- Every model has `created_at` and `updated_at` (timestamps with timezone)

## Migrations

- Always run `--autogenerate` first, then **review the diff**. Alembic occasionally generates wrong migrations for renames or constraint changes.
- One migration per logical change. Don't bundle a feature migration with an unrelated index addition.
- Migrations must be reversible — implement `downgrade()`.
- Never edit a migration that has run in production.

## Error handling

- Domain exceptions in `app/core/exceptions.py` (e.g., `UserNotFound`, `EmailAlreadyTaken`)
- Map them to HTTP responses via exception handlers in `main.py`
- Don't raise `HTTPException` from services — that couples business logic to HTTP

## Auth

- JWT via `python-jose`, hashed passwords via `passlib[bcrypt]`
- Reusable dependency: `current_user: User = Depends(get_current_user)`
- Permission checks via per-route dependencies, not inside handlers

## Testing

- pytest + pytest-asyncio (mode = "auto")
- Each test gets a fresh transaction that rolls back at the end (see `conftest.py`)
- Use `httpx.AsyncClient` against the FastAPI app — don't start a real server
- Factories with `polyfactory` or `factory_boy` for test data
- Aim for service-level tests (more) and route-level tests (fewer, integration-shaped)

## Common pitfalls

- **Sync ORM in async handler**: blocks the event loop. Always `await session.execute(...)`.
- **Returning ORM models directly**: leaks fields you didn't intend. Always go through Pydantic.
- **`Depends()` without caching**: every nested dependency runs once per request unless you use `use_cache=True` (the default — but check if you change scope).
- **N+1 queries**: use `selectinload` or `joinedload` for relationships you'll access.
- **Pydantic v1 patterns** (`.dict()`, `.parse_obj()`) — these are deprecated in v2.

## Out of scope

- Don't add Celery / RQ / Dramatiq without discussion — we use BackgroundTasks + a separate worker process.
- Don't add new auth providers without confirming the threat model.
- Don't introduce GraphQL.

## When in doubt

Read the FastAPI docs section on the topic — they're excellent and exhaustive. Cite the link in your PR.
