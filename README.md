<div align="center">

<img src="assets/logo.png" width="140" height="140" alt="Agent Habitpack" />

# Agent Habitpack

*Local agent manager · make agents follow your habits*

**English** | [简体中文](README.zh.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Tauri](https://img.shields.io/badge/Tauri-2-FFC131)](https://tauri.app/)
[![React](https://img.shields.io/badge/React-19-61DAFB)](https://react.dev/)
[![Rust](https://img.shields.io/badge/Rust-stable-DEA584)](https://www.rust-lang.org/)

</div>

**Agent Habitpack Desktop** is a local **agent management tool** for coding agents such as Cursor, Claude Code, and Codex. Use it to manage behavior constraints, skills, project prompt templates, and on-machine model provider settings in one place. Habitpack ships as the default behavior floor; you can also pick inventory capabilities by task, or import outside assets into a machine-local library before writing them into each tool.

---

## Core features

| Module | Description |
|--------|-------------|
| **Resources** | In-app catalog of Habitpack behavior constraints, inventory skills (reusable `SKILL.md` procedures), project prompt templates, and agent profiles. When you are reviewing, planning, or building, narrow the list by type, development stage (bootstrap / plan / build / review / ship / extend), and function (coding, review, git, docs, …) so it matches the task. Open an item for summary, how-to, tips, and full preview, then install one item or open local docs / upstream. |
| **Batch setup** | One-tool write panel: pick the tool and project folder, use a preset or check inventory skills, and write Habitpack rules plus skill folders to the expected paths. Use after you know what to install from Resources, then land it on Claude / Cursor / Codex in one pass. |
| **AI config** | Write Claude Code / Codex provider API keys and base URLs on this machine (optionally activate the provider). Nothing is committed to this git repo. |
| **User library** | Bring outside skills or constraints onto this machine first: import a folder with `SKILL.md`, constraint-like markdown, or a git URL (shallow clone). Entries show a Yours badge, survive restart, and can be removed; `inventory/catalog.json` is left alone by default. |
| **Habitpack seed** | Built-in thirteen behavior constraints (scope, honesty, destructive confirms, …; bodies under `rules/` / `docs/AGENTS*.md`) as the agent’s default floor. Learn in Resources; install via Batch setup or by copying the prompt pack. |
| **Inventory** | Shipped extension pack indexed by `catalog.json` (skills, prompt templates, agent profiles), shown in Resources and Batch setup. See [`inventory/`](inventory/README.md). |

Without the GUI you can still copy [`docs/AGENTS.en.md`](docs/AGENTS.en.md) into a project, or load the skill via [Agensi](https://www.agensi.io/skills/thirteen-constraints-for-a-coding-agent). See **Without the desktop app** below.

Under the hood it is a local Tauri desktop app (React UI + Rust commands for the filesystem and each agent tool’s config). Stack and commands: [`desktop/README.md`](desktop/README.md).

---

## Quick start

### Prerequisites

- [Node.js](https://nodejs.org/) (with npm)
- [Rust stable](https://rustup.rs/) (`rustc` / `cargo`)
- Windows: [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) with the C++ workload (MSVC)
- For URL import: `git` on PATH

If Rust downloads are slow in China, mirrors such as `https://rsproxy.cn` for `RUSTUP_DIST_SERVER` / `RUSTUP_UPDATE_ROOT` may help.

### Run locally

```bash
cd desktop
npm install
npm run tauri dev
```

The app walks upward from the process directory to find `inventory/catalog.json`, so start it **from this repository** until a standalone installer exists.

### Suggested first session

1. Open **Resources**: pick the job you are doing (e.g. code review), filter by type / stage / function, read the blurb and preview, then install.  
2. To land several items at once, use **Batch setup** with a tool and project folder.  
3. For third-party models, save keys under **AI config**.  
4. For skills outside this repo, use **Add folder** or **Add URL** on Resources.

---

## Without the desktop app

| Approach | When |
|----------|------|
| Copy [`docs/AGENTS.en.md`](docs/AGENTS.en.md) into `AGENTS.md` / `CLAUDE.md` / `.cursor/rules/` | You only need the Habitpack constraint seed in a project |
| Paste P0 rules (`01`–`03`) into one chat | Small tasks; more rules in [`rules/README.en.md`](rules/README.en.md) |
| [Agensi · Agent Habitpack](https://www.agensi.io/skills/thirteen-constraints-for-a-coding-agent) | One-step skill load via Agensi MCP |
| [`inventory/INSTALL.md`](inventory/INSTALL.md) | Manual inventory install outside the GUI |

---

## Security notes

- Keep API keys in machine-local tool config or environment variables — **never** commit them here.  
- The AI config tab does not write secrets into git.  
- URL import runs local `git clone`; only import sources you trust.  
- The user library does not update `inventory/catalog.json` unless you deliberately absorb entries per [`inventory/SCHEMA.md`](inventory/SCHEMA.md).

---

## Docs

| Doc | Purpose |
|-----|---------|
| [desktop/README.md](desktop/README.md) | Runbook, tabs, user library, Rust commands, directory notes |
| [docs/README.md](docs/README.md) | Role-ordered docs hub |
| [rules/README.en.md](rules/README.en.md) | Habitpack rules hub (English) |
| [inventory/README.md](inventory/README.md) | Inventory overview and asset kinds |
| [inventory/SCHEMA.md](inventory/SCHEMA.md) | Catalog fields and user-library boundary |
| [skills/agent-habitpack/](skills/agent-habitpack/) | Cursor Skill / Agensi package |
| [简体中文 README](README.zh.md) | Chinese landing page |

---

## Contributing and license

Product bugs, install repros, and Habitpack violation quotes (for rule “violation signals”) are all welcome.

This project is [MIT](LICENSE) licensed. Upstream licenses for vendored inventory assets are listed in [`inventory/ATTRIBUTION.md`](inventory/ATTRIBUTION.md).

---

Built for people who want agents that follow habits — not vibes.
