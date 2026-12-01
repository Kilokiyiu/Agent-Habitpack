# Agent Habitpack Desktop

What is this? A local Tauri 2 desktop app that browses the repo `inventory/` catalog and can install skill folders onto agent skill paths. When do you need it? When you want a GUI over Habitpack’s additive skills, prompts, and agent profiles. After running it you can filter assets, preview markdown, and copy a skill directory to a destination you choose.

## Stack

- Tauri 2
- React + TypeScript + Vite
- Reads `../inventory/catalog.json` from the repository root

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

## MVP commands (Rust)

| Command | Purpose |
|---------|---------|
| `repo_info` | Resolved repo root + catalog path |
| `load_catalog` | Raw `catalog.json` text |
| `read_inventory_file` | Read a file under `inventory/` only |
| `install_skill_folder` | Copy a skill directory to a destination parent folder |

Out of MVP: cloud sync, accounts, auto-update, agent profile mount wizard UI.
