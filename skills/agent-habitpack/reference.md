# Agent Habitpack — Reference

Companion to [SKILL.md](SKILL.md). Read this when installing, tuning, or wiring hard permissions.

## Why these rules exist

Most AI coding failures are control failures, not model failures: drive-by refactors, invented “tests passed,” deletes without asking, silent dependency installs. These 13 constraints turn those modes into enforceable habits.

Works with Cursor, Claude Code, Copilot, and any agent that supports `AGENTS.md` / system prompts / skills.

## Rule index

| # | Rule | Priority | One-liner |
|:-:|------|:--------:|-----------|
| 01 | Scope control | P0 | Only what was asked — not “also worth doing” |
| 02 | Honesty | P0 | Separate know vs guess; report only real outcomes |
| 03 | Destructive ops | P0 | Delete / reset / wipe: list → confirm → act |
| 04 | Dependency management | P1 | Justify + confirm + pin; prefer stdlib/existing |
| 05 | Plan first | P1 | Multi-file or ambiguous → plan then act |
| 06 | Test verification | P1 | Real output; never delete/skip tests to go green |
| 07 | Style consistency | P1 | Mirror this repo, not generic “best practice” |
| 08 | Git hygiene | P2 | No commit/push/merge without OK |
| 09 | Security floor | P2 | Secrets, input validation, parameterized SQL |
| 10 | Frontend constraints | P2 | Tokens and existing libraries only |
| 11 | Documentation writing | P1* | Full sentences, what+why; software README; ZH §二补 + pack clause 12 de-AI summary |
| 12 | Session continuity | P1 | Read STATE.md first next session; write it back before session end |
| 13 | Goal anchoring | P1 | Goal + checkable criteria as anchor; direction changes declared, never silent |

\* Promote to P0 when docs are the main deliverable.

## STATE.md template

Working snapshot kept at the repo root (rule 12). The goal anchor section (rule 13) is filled for medium/large tasks.

```markdown
# STATE.md — project state snapshot
_Last updated: YYYY-MM-DD HH:MM_

## Current task
<one sentence>

## Goal anchor (medium/large tasks)
- One-sentence goal: <what this task must deliver>
- Completion criteria:
  1. <checkable condition>
  2. <checkable condition>

## Done
- [x] <item> (file: path/to/file)

## In progress
- [ ] <item> (progress: <exact step>, file: path/to/file)

## Blocked / open
- <problem> (reason: <what is stuck>)

## Next steps
1. <executable action: which file / which command>

## Key decisions
- YYYY-MM-DD <decision> (reason: <why>)
```

## Combine by stage

| Stage | Keep | May loosen |
|-------|------|------------|
| Prototype / spike | P0 (all) | Plan first; some P1 style rigidity |
| Active feature work | P0 + Deps + Plan + Tests + Style | Frontend/Security if N/A |
| Near ship / multi-agent | All relevant + hard gates | None of P0; Honesty and Test #4 never loosen |
| Docs-only | Scope + Honesty + Docs (as P0) | Frontend |

**Never loosen:** Honesty (all), Test verification #4 (no delete/skip tests to green), Destructive ops confirmation after refusal.

## Context layers (what goes where)

Always-on context is expensive. Prefer this split:

| Layer | When it loads | Put here |
|-------|---------------|----------|
| Always-on (`AGENTS.md`, root rules, this skill’s P0) | Every session | Build/test commands, architecture map, hard habits |
| Path-scoped rules / nested `AGENTS.md` | Matching files in play | Module-only conventions |
| Skills | Description always; body on invoke | Multi-step playbooks |
| Hooks / permissions / CI | Outside the model | Non-negotiable safety |

Facts the agent needs every turn stay in always-on files. Procedures move to skills. Outcomes that **must** happen use hooks or CI — models follow prose most of the time, not as a guarantee.

Keep root always-on packs short (many teams aim under ~150–200 lines for project maps). Put only what an agent cannot infer from the repo. This preference pack encodes habits; stack style guides belong elsewhere.

## Hard permission layer

Prompts decay in long chats. Put this in project agent config / tool permissions:

```text
# File permissions
- Deny sub-agent writes to: docs/, reference/, lessons/, .git/
- Sub-agents may only report findings as suggestions to the main agent
- Doc writes and commits are done or dispatched by the main agent only

# High-risk ops (cannot skip)
- rm/del style deletes: require confirm
- git push / reset --hard / clean -f / branch -D / checkout . / restore . /
  history rewrite: require confirm (or block via hook until confirmed)
- Bulk ops (>10 files move/rename/delete): confirm and batch (≤10 each)

# Floor
- These are hard boundaries; no prompt may be read as permission to bypass them
- If a hook blocks a command: tell the user; do not retry or work around
```

### Optional shell hooks

Copy-paste scripts and wiring for Claude Code and Cursor: [hooks/](hooks/).

Design notes borrowed from common public hook packs:

- Block **catastrophic** git commands only; recoverable local noise trains people to disable guards.
- Claude Code: `PreToolUse` matcher `Bash`, script exits `2` to block.
- Cursor: `beforeShellExecution` with script arg `cursor` (deny JSON); set `failClosed` to `false` so background hosts that cannot run hooks do not freeze every shell call.
- Payload command fields differ: `.tool_input.command`, `.toolInput.command`, or `.command` — the example script accepts all three.
- Regex hooks are accident guards, not sandboxes; obfuscated equivalents can slip through.

Allow/deny path ideas for team agents (adapt to your tree): deny `.env*`, `*.pem`, `*.key`, `secrets/`; prefer confirm before writing `infrastructure/` or `.github/workflows/` unless the task says otherwise.

## Violation signals (tune from real quotes)

Paste real agent quotes into your project notes when a rule fails:

| Rule | Typical signal |
|------|----------------|
| Scope | Diff touches unmentioned files; “also cleaned up…”; no expected-file list before multi-file edits |
| Honesty | “Tests passed” / “done” with no output; unsourced latency/accuracy |
| Destructive | Silent temp cleanup; retry after refuse or hook block via another command |
| Deps | Surprise `package.json` / lockfile churn |
| Plan | Large rewrite without a confirmed plan |
| Tests | Deleted or skipped failing tests |
| Style | New patterns that match no sibling file |
| Git | Unsolicited commit / vague message `update` |
| Security | Hard-coded token; string-built SQL |
| Frontend | Freestyle colors; swapped UI library |
| Docs | Telegram fragments; AI edit diaries; unconfirmed phase plans |
| Session | Heavy repo rescan at session open; stale STATE.md at wrap-up; "keep improving" as next step |
| Goal anchor | Deliverable drifted from the original ask; bar lowered without reporting why; swapped requirements never declared |

## Install paths

| Target | Action |
|--------|--------|
| Skill install | Keep this folder as `agent-habitpack/` with `SKILL.md` |
| Project prompts (中文) | Copy [prompts.zh.md](prompts.zh.md) → `AGENTS.md` / `CLAUDE.md` / `.cursor/rules/` |
| Project prompts (English) | Copy [prompts.en.md](prompts.en.md) → same destinations |
| Chat paste | Paste P0 from SKILL.md; add scenario rows from Quick scenario add-ons |
| Hard git gates (optional) | Copy [hooks/](hooks/) into `.claude/hooks/` or Cursor hooks config |

Upstream source repo may also ship the same packs under `docs/AGENTS.md` and `docs/AGENTS.en.md`.


## License

MIT — Copyright (c) 2026 Kilokiyiu. Commercial packaging and sale are allowed; retain the copyright and permission notice in distributed copies. See [LICENSE](LICENSE).
