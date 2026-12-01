# Go standard-library HTTP service — Agent Guide

A Go 1.22+ HTTP service using only the standard library (`net/http` with the new `ServeMux` routing patterns). Postgres via `pgx/v5`. No frameworks. Tests via `testing` + `testify`.

## Quick commands

- Build: `go build ./...`
- Run: `go run ./cmd/api`
- All tests: `go test ./...`
- One test: `go test ./internal/users -run TestCreateUser -v`
- With coverage: `go test ./... -cover`
- Race detection: `go test ./... -race`
- Lint: `golangci-lint run`
- Format: `gofmt -w . && goimports -w .`
- Vet: `go vet ./...`

## Project structure

```
cmd/
  api/main.go           # Server entry point
internal/
  config/               # env parsing
  http/
    server.go           # mux setup, middleware
    middleware/
    handlers/
      <resource>.go     # http.Handler implementations
  service/
    <resource>/         # Business logic — no http imports
      service.go
      service_test.go
  repo/
    <resource>/
      repo.go           # pgx queries
      repo_test.go
  domain/
    <resource>.go       # Plain struct types and domain errors
migrations/             # golang-migrate
```

## Conventions

1. **Standard layout**: `cmd/` for entry points, `internal/` for app code (cannot be imported externally).
2. **Errors are values**: return errors, don't panic. Wrap with `fmt.Errorf("scope: %w", err)`.
3. **Interfaces at consumer sites**, not at implementation sites. Define `UserRepo` interface in `service/user/`, not in `repo/user/`.
4. **No global state.** Pass dependencies explicitly. The server struct holds db, config, logger.
5. **`context.Context` first arg** on every function that does I/O.

## HTTP routing (Go 1.22+)

```go
mux := http.NewServeMux()
mux.HandleFunc("GET /users/{id}", h.getUser)
mux.HandleFunc("POST /users", h.createUser)
```

Use the new pattern syntax with method prefix and path variables. No third-party router needed.

## Handlers

```go
func (h *Handler) getUser(w http.ResponseWriter, r *http.Request) {
    id := r.PathValue("id")
    user, err := h.svc.Get(r.Context(), id)
    if errors.Is(err, domain.ErrNotFound) {
        respondError(w, http.StatusNotFound, "user not found")
        return
    }
    if err != nil {
        respondError(w, http.StatusInternalServerError, "internal error")
        return
    }
    respondJSON(w, http.StatusOK, user)
}
```

- Helpers `respondJSON` and `respondError` in a shared package
- Decode request bodies with `json.NewDecoder(r.Body).Decode(&dst)` and check `DisallowUnknownFields()`
- Validate with a small validator package; don't pull in heavy frameworks

## Errors

- Domain errors as exported `var` in `domain/`: `var ErrNotFound = errors.New("not found")`
- Service returns these; handler maps to HTTP status
- Wrap with `fmt.Errorf("...: %w", err)` to preserve the error chain

## Database

- pgx/v5 directly; no ORM
- Use prepared queries via `pgx` named queries
- `pgxpool.Pool` lives on the server struct
- Always `context.Context` on queries — connection cancellation is critical

## Testing

- Table-driven tests for service logic
- Use a real Postgres for repo tests, in a transaction that rolls back
- Don't mock the standard library; create test doubles for your own interfaces only
- `testify/require` for assertions that should stop the test, `testify/assert` for ones that shouldn't

## Patterns we follow

- Constructor functions: `func NewService(repo Repo) *Service`
- Sentinel errors over typed errors for the small set of expected failures
- Logging via `log/slog` — structured, not printf-style

## Patterns we avoid

- **`init()` functions** for anything beyond registering with stdlib (encoding/gob, etc.)
- **Global variables** beyond the unavoidable (sentinel errors)
- **Frameworks** (gin, echo, fiber). Stdlib + the new mux is enough.
- **`interface{}` / `any`** when a concrete type fits

## Common pitfalls

- **Goroutine leaks**: any goroutine you spawn must have a clear exit path; pass a context and select on `ctx.Done()`.
- **Map iteration order**: nondeterministic. Don't rely on it in tests.
- **`time.Now()` in code under test**: inject a clock interface or use `time.Now()` only in main.

## Out of scope

- Don't add gin, echo, fiber, chi
- Don't add an ORM
- Don't add gRPC unless the README says we need it
