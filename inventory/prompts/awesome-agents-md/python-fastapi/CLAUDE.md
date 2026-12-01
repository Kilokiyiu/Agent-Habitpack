# CLAUDE.md — FastAPI

Read [AGENTS.md](./AGENTS.md) first. This file is the Claude Code-specific layer.

## Sub-agents

Defined in `.claude/agents/`:
- `route-designer` — designs new routes (handler + service + schema + tests) given a resource description
- `migration-reviewer` — reviews `alembic --autogenerate` output and flags suspicious diffs (renames, dropped columns, missing indexes)
- `service-extractor` — pulls business logic out of fat route handlers into pure service functions
- `pydantic-converter` — converts Pydantic v1 patterns to v2

Invoke: `Use the migration-reviewer agent on the latest migration.`

## Skills

In `.claude/skills/`:
- `alembic-write` — generate Alembic migrations with proper `downgrade()` implementations
- `pytest-fixture` — extend the `conftest.py` fixture set without breaking existing tests
- `httpx-mock` — generate `httpx-mock` stubs for outbound HTTP

## Permissions

Without asking, you may:
- Run `uv run pytest`, `uv run ruff check .`, `uv run mypy app`
- Read any file
- Run `uv sync` after editing `pyproject.toml`

Ask first before:
- Running `uv run alembic upgrade head` (mutates the dev DB)
- Editing anything in `app/core/security.py`
- Adding a new dependency (especially heavy ones — sqlalchemy alternatives, async frameworks)
- Editing an existing migration

## Plan mode

Use plan mode for:
- Any change touching > 2 service modules
- Schema migrations
- Auth or permission changes
- Anything that introduces a background task

## Commit style

Conventional commits. Propose; don't run `git commit` yourself.

```
feat(users): add email verification endpoint

Adds POST /v1/users/verify-email and the corresponding service
function. Email send is queued via BackgroundTasks (no Celery yet).
```

## Tooling preferences

- **Always** use `uv` — never bare `python -m pip` or `python -m pytest`
- For long-running commands (`uvicorn --reload`, watch-mode tests), run in background and check status
- Prefer `Grep` and `Glob` over Bash-grep
