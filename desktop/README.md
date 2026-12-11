# Agent Habitpack Desktop

Developer runbook for the **agent management** desktop product. End-user story and feature overview live in the root [README.md](../README.md) / [README.zh.md](../README.zh.md). This page covers how to build, run, and extend the app from source.

## Stack

| Layer | Tech |
|-------|------|
| Shell | Tauri 2 |
| UI | React 19 + TypeScript + Vite 8 |
| Commands | Rust (`src-tauri/`) |
| Catalog | Repo-root `inventory/catalog.json` (`schema_version` ≥ 3) |
| Icons | `npx tauri icon ../assets/logo.png` → `src-tauri/icons/` |

## Prerequisites

- Node.js + npm
- Rust stable (`rustc` / `cargo` via rustup)
- Windows: Visual Studio Build Tools with the C++ workload (MSVC)
- Optional: `git` on PATH (required only for URL import)

If Rust downloads are slow in China, mirrors such as `https://rsproxy.cn` for `RUSTUP_DIST_SERVER` / `RUSTUP_UPDATE_ROOT` may help.

## Run

```bash
cd desktop
npm install
npm run tauri dev
```

The app walks upward from the process cwd and from `src-tauri` to find `inventory/catalog.json`. Start it from this repository until a standalone installer exists.

Useful checks:

```bash
cargo check          # from desktop/src-tauri
npm run build        # from desktop/ (tsc + vite)
```

## Main tabs

| Tab | Job |
|-----|-----|
| **Resources** | Learn one asset, then install. Filters: type, stage, function, source (shipped / yours). Locale-aware blurbs; Habitpack core follows UI language. |
| **Batch setup** | Write Habitpack plus selected inventory skills into one tool. Presets, skill filters, folder pickers. |
| **AI config** | Store Claude Code / Codex provider keys on this machine only. |

Install destinations use the system folder dialog.

## Resources detail pane

1. **What** — `summary` / `when_to_use` / `notes` (locale-aware)
2. **How** — `how_to_use` when it matches UI language; otherwise UI fallback
3. **Tips** — same locale rule
4. **Deeper** — local `docs_path` / preview, or `source_repo` in the browser
5. **Install** — type-specific actions after the intro

Field model: [inventory/SCHEMA.md](../inventory/SCHEMA.md).

## User-added assets

| Action | Behavior |
|--------|----------|
| Add folder | Detect `SKILL.md` (skill) or markdown (constraint); copy into app data |
| Add URL | Shallow `git clone`; import root skill, child skill folders, or markdown constraint |
| Remove | Deletes the local library entry and copied files |
| Persist | `%LOCALAPPDATA%\io.habitpack.desktop\user-library\` (Windows); not `catalog.json` |

Batch setup still lists shipped inventory skills only. Override library root in tests with `HABITPACK_USER_LIBRARY`.

## Useful Rust commands

| Command | Purpose |
|---------|---------|
| `repo_info` | Resolved repo root + catalog path |
| `load_catalog` | Raw `catalog.json` |
| `load_user_library` / `import_user_*` / `remove_user_asset` | User library |
| `read_inventory_file` / `read_repo_file` / `read_user_library_file` | Preview |
| `resolve_asset_path` | Absolute path (`path_root`: inventory / `repo` / `user`) |
| `install_*` / `mount_*` | Habitpack, skills, prompts, profiles |
| `list_providers` / `save_provider_key` | AI config |

## Out of scope (for now)

Cloud sync, accounts, auto-update, and a standalone Windows installer (the app still expects this repo nearby).
