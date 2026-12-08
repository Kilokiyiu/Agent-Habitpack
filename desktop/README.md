# Agent Habitpack Desktop

What is this? A local Tauri 2 desktop app that helps newcomers **learn** Habitpack and inventory assets (what / how / tips / deeper links), then install them into coding tools. When do you need it? When you want a guided GUI instead of only copy-pasting markdown. After running it you can browse the Catalog explanation page, preview docs, open upstream repos, and mount constraints or skills.

End-user story (what the product is for) lives in the root [README.md](../README.md) / [README.zh.md](../README.zh.md). This page is the **developer runbook** to build and run the app from this repository.

## Stack

- Tauri 2
- React + TypeScript + Vite
- Reads `../inventory/catalog.json` from the repository root (`schema_version` ≥ 2 guide fields)

## Prerequisites

- Node.js + npm
- Rust stable (`rustc`, `cargo`) via rustup
- Windows: MSVC build tools (Visual Studio Build Tools with C++ workload)

If Rust downloads are slow in China, mirrors such as `https://rsproxy.cn` for `RUSTUP_DIST_SERVER` / `RUSTUP_UPDATE_ROOT` may help.

## Run

From this `desktop/` directory:

```bash
npm install
npm run tauri dev
```

The app walks upward from the process cwd and also from `src-tauri` to find `inventory/catalog.json`. Start it from this repo so that path resolves.

## What the Catalog shows

For each asset the detail pane aims to answer:

1. **What it’s for** — `summary` + `when_to_use` (falls back to `notes`)
2. **How to use** — `how_to_use`
3. **Tips** — pairing with Habitpack, near-duplicates, host deps
4. **Go deeper** — open local `docs_path` / preview, or open `source_repo` in the browser

Field definitions: [inventory/SCHEMA.md](../inventory/SCHEMA.md).

## Useful commands (Rust)

| Command | Purpose |
|---------|---------|
| `repo_info` | Resolved repo root + catalog path |
| `load_catalog` | Raw `catalog.json` text |
| `read_inventory_file` / `read_repo_file` | Preview markdown |
| `resolve_asset_path` | Absolute path for opener (local docs) |
| `install_*` / `mount_*` | Habitpack, skills, prompts, profiles |
| `list_providers` / `save_provider_key` | Local API keys (Keys tab) |

Not in scope yet: cloud sync, accounts, auto-update, standalone Windows installer (app still expects this repo nearby).
