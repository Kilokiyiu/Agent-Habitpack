# Inventory schema

What is this? The field model and absorb bar for catalog entries in this repository. When do you need it? Before adding a new skill, prompt template, or agent profile under `inventory/`. After reading it you can write an entry that matches the four platform asset types.

## Asset types

| Type | Definition | Example in this tree |
|------|------------|----------------------|
| `skill` | Reusable `SKILL.md` (or equivalent) with triggers and procedure | `skills/chinese-code-review/` |
| `constraint` | Standing behavior rules (Habitpack seed lives in `rules/`, not duplicated here) | Habitpack 01–13 |
| `prompt` | Copy-paste project or persona instructions | `prompts/awesome-claude-md/nextjs/` |
| `agent_profile` | Named wiring: which constraints + skills + prompts an agent loads | `agents/cross-tool-mount/` |

## Required fields (for new catalog notes)

| Field | Meaning |
|-------|---------|
| `id` | Stable slug, e.g. `skill.superpowers.chinese-code-review` |
| `type` | `skill` · `constraint` · `prompt` · `agent_profile` |
| `name` | Human title |
| `summary` | One sentence |
| `source_repo` | Upstream URL |
| `license` | SPDX id or `unknown` |
| `target_agents` | cursor · claude-code · codex · opencode · other |
| `absorb_status` | `seed` · `absorb` · `link_only` · `blocked` |
| `path_root` | Optional. `inventory` (default) or `repo` for Habitpack seed files under `docs/` / `rules/` |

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

Draft triage history may still exist under gitignored `local/platform-inventory/`. New assets must update `CATALOG.md`, `catalog.json`, and `ATTRIBUTION.md` together.
