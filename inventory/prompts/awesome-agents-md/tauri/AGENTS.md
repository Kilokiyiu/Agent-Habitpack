# Tauri 2 — Agent Guide

Tauri 2 desktop app. Rust backend (`src-tauri/`), TypeScript + React + Vite frontend (`src/`). pnpm.

## Quick commands

- Install JS deps: `pnpm install`
- Install Rust deps: `cd src-tauri && cargo build` (or just run `pnpm tauri dev`)
- Dev: `pnpm tauri dev`
- Build app: `pnpm tauri build`
- Bundle for platform: `pnpm tauri build --target universal-apple-darwin` (etc.)
- Test (frontend): `pnpm test`
- Test (Rust): `cd src-tauri && cargo test`
- Format Rust: `cargo fmt --manifest-path src-tauri/Cargo.toml`
- Lint Rust: `cargo clippy --manifest-path src-tauri/Cargo.toml -- -D warnings`

## Project structure

```
src/                    # Frontend (TypeScript + React + Vite)
  App.tsx
  main.tsx
  api/                  # Wrappers around invoke() calls
src-tauri/
  src/
    main.rs             # Tauri entry point
    commands/           # #[tauri::command] handlers
    state.rs            # AppState
    error.rs
    fs.rs               # File system helpers
  Cargo.toml
  tauri.conf.json       # App config: identifier, allowlist, bundle
  capabilities/         # Tauri 2 capability files (the new permission model)
public/
```

## Architecture

- **Frontend can ONLY call Rust via `invoke('command_name', args)`** — no direct file/process/network access from JS unless explicitly enabled in capabilities.
- **Capabilities define what the frontend can do** — they replace Tauri 1's allowlist. Be minimal.
- **Commands are typed on both sides**: derive `Serialize`/`Deserialize` for inputs and outputs in Rust; mirror the type in TypeScript.

## Commands pattern

```rust
// src-tauri/src/commands/users.rs
#[tauri::command]
pub async fn get_user(id: String, state: State<'_, AppState>) -> Result<User, AppError> {
    state.repo.get_user(&id).await
}
```

```ts
// src/api/users.ts
import { invoke } from "@tauri-apps/api/core";
import type { User } from "./types";

export async function getUser(id: string): Promise<User> {
  return await invoke("get_user", { id });
}
```

Type duplication is the cost; eliminate it with `tauri-specta` if it becomes painful.

## State

- `AppState` struct in `src-tauri/src/state.rs`
- Wrap with `Mutex` or `RwLock`; pass via `tauri::State<'_, AppState>` extractor
- Don't hold locks across `await` — same Rust pitfall as elsewhere

## Capabilities (Tauri 2)

```json
// src-tauri/capabilities/main.json
{
  "identifier": "main-capability",
  "windows": ["main"],
  "permissions": [
    "core:default",
    "fs:allow-read-text-file",
    { "identifier": "fs:scope", "allow": [{ "path": "$APPDATA/myapp/*" }] }
  ]
}
```

Add the minimum permissions per window. The error messages are explicit when a missing permission blocks a call.

## Auto-updates

- Configure `tauri.conf.json` `updater` block with the public key
- Sign releases with the private key during CI
- Test the update flow on every release branch — broken updates are unrecoverable in the wild

## Patterns we follow

- Errors as `Result<T, AppError>` where `AppError` implements `Serialize` (Tauri serializes errors back to JS)
- Long-running tasks: spawn from a command, return a request ID, emit events for progress (`window.emit("event", payload)`)
- Frontend listens via `listen('event', cb)` from `@tauri-apps/api/event`

## Patterns we avoid

- **Bypassing commands** by enabling the JS-side filesystem/process APIs broadly — defeats the security model
- **Synchronous commands** for I/O — block the main thread
- **Storing secrets in localStorage** — use the OS keychain via `tauri-plugin-stronghold` or a similar plugin

## Common pitfalls

- **Forgetting to register a command**: command not found errors. Add to `.invoke_handler(tauri::generate_handler![...])` in `main.rs`.
- **Dev vs. bundle differences**: the dev build uses Vite's HMR origin; capabilities and CSP must allow it. Production builds use `tauri://localhost` (or `asset://`) — different rules.
- **Window state lost on rebuild**: by design. Use `tauri-plugin-store` for persistent app state.
- **macOS code signing**: builds work locally without it; distribution requires Apple Developer cert + notarization.

## Out of scope

- Don't switch to Electron
- Don't add a Rust web framework — Tauri owns the IPC layer
- Don't bundle Node — keep the Rust + WebView model intact
