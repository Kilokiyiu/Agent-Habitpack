# Tauri 2 desktop app

Tauri 2 with Rust backend and TypeScript + React + Vite frontend. Strict capabilities-based permission model.

## Files

| File | Tool |
|---|---|
| [`AGENTS.md`](./AGENTS.md) | Universal |

## Opinionated choices

- Tauri, not Electron
- React + Vite frontend (swap freely — Tauri is framework-agnostic)
- `tauri-specta` if type-duplication becomes painful (not by default)
