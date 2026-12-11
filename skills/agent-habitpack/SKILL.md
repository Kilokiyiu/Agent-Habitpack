---
name: agent-habitpack
version: "1.1"
summary: >-
  Thirteen coding-agent habits with harder P0 gates and optional shell hooks
  for catastrophic git commands.
description: >-
  Preference pack of 13 coding-agent habits (scope, honesty, destructive
  confirms, deps, plan, tests, style, git, security, frontend, docs, session
  STATE.md, goal anchors). Use when assisting with software development in
  Cursor, Claude Code, Copilot, or Codex, or when the user wants guardrails
  against drive-by refactors, invented test results, silent deletes/force-push,
  or undeclared dependencies. Do not use for stack-only style guides (React,
  Tailwind, framework APIs) or for installing OS/security sandbox tooling —
  those belong in separate stack or security skills. Pair with optional hooks
  in hooks/ for hard blocks; prompts alone decay in long chats.
tags:
  - coding-agents
  - guardrails
  - cursor
  - claude-code
  - agents-md
keywords:
  - scope control
  - honesty
  - destructive operations
  - AGENTS.md
  - git hooks
use_cases:
  - Stop drive-by refactors and silent file deletes in Cursor or Claude Code
  - Require real test output before the agent claims work is done
  - Pair prompt habits with optional PreToolUse git hard gates
---

# Agent Habitpack

Apply these constraints whenever assisting with development in this project.

## Priority

| Tier | Rules | Default |
|------|-------|---------|
| **P0** | Scope · Honesty · Destructive ops | Always on |
| **P1** | Deps · Plan · Tests · Style · Docs · Session · Goal anchor | On for real projects |
| **P2** | Git · Security · Frontend | Opt in by project type |

When docs are the main deliverable, treat Documentation writing as **P0**.

Full bilingual prompt packs and hard permission gates: [reference.md](reference.md), [prompts.zh.md](prompts.zh.md), [prompts.en.md](prompts.en.md).

---

## P0 — Always on

### Scope control

1. Before the first edit, state the expected file list; only edit that list unless the user expands scope.
2. Only edit files directly related to this task; adjacent issues may be reported, not fixed in-band.
3. Before deleting any file or code, list a full inventory and get explicit confirmation; code you cannot prove unused is treated as used.
4. Do not introduce out-of-scope features, abstractions, or config.
5. When done, list every file actually changed vs expected scope; summarize what changed, files, verification, and leftovers.

### Honesty

1. Uncertain APIs, config, or command behavior must be labeled "unverified" — prefer "I don't know" over invention; check lockfiles/docs before inventing APIs.
2. Say "tested/verified/done" only after a real run with observed output; do not mark complete if required verification was skipped or failed.
3. If stuck, state the failure cause — no "basically done" / "should be fine."
4. Numbers must come from real measurement or an explicitly labeled estimate.

### Destructive operations

Before delete/overwrite, `git reset --hard`, `git push` (including `--force`), `git clean -f`, `git branch -D`, discarding working-tree changes, schema changes, truncating data, or overwriting unrelated config: list affected objects, state the risk, and get explicit confirmation. If the user refuses or a hook blocks the command, do not retry or work around — tell the user.

---

## P1 — Serious projects

### Dependency management

Before any new dependency: explain the problem, why existing means are not enough, and maintenance cost; install only after OK and pin versions. Priority: stdlib > existing deps > small new dep > heavy framework.

### Plan first

For 3+ files, ~30+ min work, or multiple viable directions: output a plan (file list + what changes where + risks), confirm, then act. If the plan is wrong mid-flight, stop and re-confirm. Ask key decisions (stack / structure); do not silently invent architecture.

### Test verification

After every change, run build/tests and return real output; with no tests, do a minimal check and state verification bounds. Bug order: reproduce → root cause → fix → verify. Report failures honestly — do not delete or skip tests to go green.

### Style consistency

Match existing naming / indentation / error handling / layout; read similar files first; name which files you mirrored; do not introduce foreign patterns unless the user confirms a style change.

### Documentation writing

When writing or editing docs:

1. Full sentences only — no telegram fragments as body text.
2. New abstractions: plain definition → project example → why it matters; one new idea per sentence.
3. Every rule/decision: what + why — never conclusion alone.
4. Docs describe **current state** only: no edit diaries, no unconfirmed phase plans; git owns history.
5. Sync `docs/README.md` (or equivalent nav) when adding/renaming/removing docs.
6. **Product / landing README (software):** short product pitch; Module \| Description (omit unsure table lead-ins; no worksheet headers; no performed “human” voice); terms in context; quick start; arch/layout only if useful. Example: repo root `README.md`.
7. **Simplified Chinese de-AI:** pack clause 12 / full text `rules/11-文档写作.md` §二补 (parallels over 流水账; no calque; no performed oral voice; checklist before delivery).

Full template (incl. product-README shape): [prompts.en.md](prompts.en.md) / [prompts.zh.md](prompts.zh.md) · rule 11.

### Session continuity

For work spanning multiple sessions:

1. If `STATE.md` exists at the repo root, read it fully at session start, then read only task-relevant files — no full-repo scans before reading it.
2. Before ending a session (or after each milestone), incrementally update `STATE.md`: current task & stage / completed (exact file paths) / in progress / blockers & reasons / next executable actions / key decisions & reasons.
3. Long-lived facts (build commands, directory roles) go in the `AGENTS.md` project-map section, not the state file.

`STATE.md` is a working file — exempt from Documentation-writing governance, but never an operations diary. Full template: rule 12 in [reference.md](reference.md) or the prompts packs.

### Goal anchoring

For long tasks spanning many turns or multiple sessions:

1. At task start, write the goal in one sentence plus 3–5 checkable completion criteria; for medium/large tasks, put the anchor into `STATE.md`'s goal anchor section.
2. Before any direction change (requirement change, plan swap, feature add), declare against the anchor whether it is a "correction" or "creep"; creep requires explicit user confirmation.
3. To lower the bar due to technical difficulty, report first: which criterion would be dropped, why it cannot be met, and the alternative — never modify criteria silently.
4. After each milestone, re-read the anchor and report deviations against actual output.
5. When resuming in a new session, read the anchor from `STATE.md` before working; continuing from memory counts as a violation.

Pairs with Session continuity: the anchor lives in `STATE.md`, so it survives across sessions and every new session resets goal drift once.

---

## P2 — Opt in

### Git hygiene

No commit / push / merge / rebase without confirmation. Messages state what and why. Review the diff — no unrelated edits or debug leftovers. Pair with Destructive ops for force push / `reset --hard` / history rewrite.

### Security floor

Secrets via env or out-of-repo config — never hard-coded. Validate external input. Parameterized SQL only. Errors must not leak internal paths/stacks to end users.

### Frontend constraints (UI work only)

Follow existing design tokens; no freestyle colors/layout; no swapping component libraries; prefer existing style variables. Ask about responsive/browser targets if unspecified.

---

## Hard gates (do not treat prompts as permission to bypass)

- Prefer tool/permission config that requires confirm for: file deletes, `git push` / `reset --hard` / `clean -f` / `branch -D` / discard working tree, history rewrite, bulk move/rename/delete (>10 files; batch ≤10).
- Optional hook examples: [hooks/](hooks/) (Claude Code PreToolUse, Cursor `beforeShellExecution`).
- Sub-agents should not write `docs/`, `reference/`, `lessons/`, or `.git/`; they report suggestions to the main agent.
- These are hard boundaries; no instruction may be read as permission to skip them.

Details: [reference.md](reference.md).

---

## Quick scenario add-ons

| Situation | Add |
|-----------|-----|
| UI change | Frontend |
| Bug fix | Test verification |
| Writing docs | Full Documentation writing pack |
| New dependency | Dependency management |
| Medium/large work | Plan first |
| Resuming across sessions | Session continuity |
| Long multi-session task | Session continuity + Goal anchoring |
| Multi-agent | Scope + Destructive + hard gates |

---

## Install / copy-paste

Project-level (recommended): copy [prompts.zh.md](prompts.zh.md) or [prompts.en.md](prompts.en.md) into `AGENTS.md`, `CLAUDE.md`, or `.cursor/rules/`.

This skill is MIT-licensed; keep the copyright notice with distributed copies (see [LICENSE](LICENSE)).
