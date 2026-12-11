# Inventory schema

What is this? The field model and absorb bar for catalog entries in this repository. When do you need it? Before adding a new skill, prompt template, or agent profile under `inventory/`, or before teaching the desktop Catalog “explanation page”. After reading it you can write an entry that matches the four platform asset types and optional guide fields.

## Asset types

| Type | Definition | Example in this tree |
|------|------------|----------------------|
| `skill` | Reusable `SKILL.md` (or equivalent) with triggers and procedure | `skills/chinese-code-review/` |
| `constraint` | Standing behavior rules (Habitpack seed lives in `rules/`, not duplicated here) | Habitpack 01–13 |
| `prompt` | Copy-paste project or persona instructions | `prompts/awesome-claude-md/nextjs/` |
| `agent_profile` | Named wiring: which constraints + skills + prompts an agent loads | `agents/cross-tool-mount/` |

## Catalog document

| Field | Meaning |
|-------|---------|
| `schema_version` | Integer. **2** adds optional guide fields; **3** adds optional `stages` / `functions` taxonomy. Readers must tolerate missing optional keys. |
| `pack` | Pack id string |
| `seed` | Habitpack seed paths (first-party) |
| `assets` | Array of asset objects |

## Required fields (for new catalog notes)

| Field | Meaning |
|-------|---------|
| `id` | Stable slug, e.g. `skill.superpowers.chinese-code-review` |
| `type` | `skill` · `constraint` · `prompt` · `agent_profile` |
| `name` | Human title |
| `path` | Relative path to the asset body or folder |
| `source_repo` | Upstream URL |
| `license` | SPDX id or `unknown` |
| `target_agents` | cursor · claude-code · codex · opencode · other |
| `path_root` | Optional. `inventory` (default) or `repo` for Habitpack seed files under `docs/` / `rules/` |

`absorb_status` remains recommended for triage docs; desktop may omit it.

## Guide fields (schema_version ≥ 2, optional)

These power the desktop Catalog explanation page. If omitted, the UI falls back to `notes` and preview.

| Field | Explanation page block | Meaning |
|-------|------------------------|---------|
| `summary` | 做什么 / What | One sentence: what this asset is |
| `when_to_use` | 做什么 / What | Scenarios, triggers, or keywords |
| `how_to_use` | 怎么用 / How | Where it installs and how to invoke (slash / auto / paste / mount) |
| `tips` | 技巧建议 / Tips | Habitpack pairing, near-duplicates, host dependencies |
| `docs_path` | 深入了解 / Deeper | Preferred relative doc to open/preview (under `path_root`) |
| `notes` | Fallback | Legacy one-liner; keep until guide fields are filled |

## Taxonomy fields (schema_version ≥ 3, optional)

These power desktop Resources filters so developers can find assets by project stage and by job. An asset may list multiple values. Missing arrays mean “uncategorized” (still visible under All).

### `stages` — development stage

| Value | Meaning |
|-------|---------|
| `bootstrap` | 起步 — rules, templates, baselines |
| `plan` | 规划 — specs, tickets, planning |
| `build` | 实现 — coding, TDD, incremental work |
| `review` | 审查 — review, security, debugging |
| `ship` | 交付 — git, docs, handoff |
| `extend` | 扩展 — design/media/MCP/memory and host tooling |

### `functions` — capability

| Value | Meaning |
|-------|---------|
| `rules` | 行为约束 |
| `planning` | 计划规格 |
| `coding` | 编码实现 |
| `review` | 代码审查 |
| `debug` | 诊断调试 |
| `docs` | 文档写作 |
| `git` | 版本协作 |
| `design` | 设计 UI |
| `research` | 检索调研 |
| `memory` | 记忆上下文 |
| `host` | 宿主工具 |

## Absorb bar

An item may be vendored here only when it fits one asset type, is paste- or install-ready, has a known license with attribution, and adds value beyond Habitpack without high-overlap duplication of the thirteen core rules.

## Committed layout

```text
inventory/
  SCHEMA.md
  CATALOG.md
  catalog.json       # machine index for desktop / tooling
  INSTALL.md
  ATTRIBUTION.md
  skills/<name>/SKILL.md
  skills/<name>/ORIGIN.md
  prompts/.../ORIGIN.md
  agents/cross-tool-mount/
```

Draft triage history may still exist under gitignored `local/platform-inventory/`. New assets must update `CATALOG.md`, `catalog.json`, and `ATTRIBUTION.md` together. When adding guide copy, prefer `catalog.json` guide fields so the desktop can show them without parsing markdown.

## User library vs vendored inventory

The desktop app can also load **user-added** skills and constraints from a machine-local library (app data, outside this git tree). Those entries use `path_root: "user"` and `origin: "user"`. They are merged into Resources at runtime and must not be written into `inventory/catalog.json` unless you intentionally absorb them under the absorb bar above.
