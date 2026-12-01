# Python + FastAPI stack

FastAPI on Python 3.12 with SQLAlchemy 2.0 (async), Alembic, Pydantic v2, and `uv` for dependency management. Async-first, service-oriented, with strict separation between routes (thin), services (pure business logic), and schemas (API contract).

## Files in this stack

| File | Tool |
|---|---|
| [`AGENTS.md`](./AGENTS.md) | Universal |
| [`CLAUDE.md`](./CLAUDE.md) | Claude Code |
| [`.cursorrules`](./.cursorrules) | Cursor |

Need `.windsurfrules`, `.github/copilot-instructions.md`, or `GEMINI.md`? PRs welcome.

## When to use this

- New FastAPI service
- Existing FastAPI codebase migrating to async + SQLAlchemy 2.0
- Team adopting strict route/service/schema separation

## Opinionated choices

- `uv`, not Poetry or Hatch
- SQLAlchemy 2.0 async, not Tortoise or SQLModel
- Pydantic v2, not v1 (some snippets break against v1)
- ruff for both lint and format, not Black + isort + flake8
- Alembic for migrations, not Tortoise's built-in
