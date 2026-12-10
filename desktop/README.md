# Agent Habitpack Desktop

What is this? A local Tauri 2 desktop app that helps newcomers **learn** Habitpack and inventory assets (what / how / tips / deeper links), then install them into coding tools. When do you need it? When you want a guided GUI instead of only copy-pasting markdown. After running it you can browse Resources with stage and function filters, preview docs, open upstream repos, batch-write Habitpack and skills into a tool, and store local API keys.

End-user story (what the product is for) lives in the root [README.md](../README.md) / [README.zh.md](../README.zh.md). This page is the **developer runbook** to build and run the app from this repository.

## Stack

- Tauri 2
- React + TypeScript + Vite
- Reads `../inventory/catalog.json` from the repository root (`schema_version` ≥ 3: guide fields plus `stages` / `functions` taxonomy)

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

## Main tabs

| Tab | Job |
|-----|-----|
| **Resources** | Browse one asset at a time: learn, then install. Filter by type, development stage, and function. List and detail blurbs follow the UI language (EN / 中文). Habitpack core shows one locale pack at a time. |
| **Batch setup** | Write Habitpack rules and selected inventory skills into one coding tool. Use presets, stage/function filters on the skill list, and folder pickers for project paths. |
| **AI config** | Store provider API keys on this machine for Claude Code / Codex (nothing is written into the git repo). |

Project and skill install destinations use the system folder dialog; paths are not typed by hand.

## What Resources shows for each asset

The detail pane aims to answer:

1. **What it’s for** — locale-aware blurb from `summary` / `when_to_use` / `notes`
2. **How to use** — `how_to_use` when it matches the UI language; otherwise the UI fallback string
3. **Tips** — same locale rule as how-to-use
4. **Go deeper** — open local `docs_path` / preview, or open `source_repo` in the browser
5. **Install** — after the intro and preview, type-specific install actions

Field definitions: [inventory/SCHEMA.md](../inventory/SCHEMA.md).

## Useful commands (Rust)

| Command | Purpose |
|---------|---------|
| `repo_info` | Resolved repo root + catalog path |
| `load_catalog` | Raw `catalog.json` text |
| `read_inventory_file` / `read_repo_file` | Preview markdown |
| `resolve_asset_path` | Absolute path for opener (local docs) |
| `install_*` / `mount_*` | Habitpack, skills, prompts, profiles |
| `list_providers` / `save_provider_key` | Local API keys (AI config tab) |

Not in scope yet: cloud sync, accounts, auto-update, standalone Windows installer (app still expects this repo nearby), and user-added assets from a local folder or upstream URL (planned next).
