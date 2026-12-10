<div align="center">

<img src="assets/agensi-skill-icon-habits.jpg" width="120" height="120" alt="Agent Habitpack — make the agent follow your habits" />

# Agent Habitpack

**English** | [简体中文](README.zh.md)

### Make your agent follow your habits

Copy-paste constraints for Cursor, Claude Code, and any agent that reads `AGENTS.md` / system prompts.

<br/>

[![Rules](https://img.shields.io/badge/rules-13_dimensions-0F172A?style=flat-square)](#3-rule-index)
[![P0](https://img.shields.io/badge/P0-always_on-DC2626?style=flat-square)](#3-rule-index)
[![P1](https://img.shields.io/badge/P1-serious_projects-D97706?style=flat-square)](#3-rule-index)
[![P2](https://img.shields.io/badge/P2-opt_in-16A34A?style=flat-square)](#3-rule-index)
[![License](https://img.shields.io/badge/license-MIT-2563EB?style=flat-square)](skills/agent-habitpack/LICENSE)
[![Agensi](https://img.shields.io/badge/Agensi-load_skill-111827?style=flat-square)](https://www.agensi.io/skills/thirteen-constraints-for-a-coding-agent)

<br/>

[Rules hub](rules/README.en.md) · [Prompt pack](docs/AGENTS.en.md) · [Skill package](skills/agent-habitpack/) · [Agensi listing](https://www.agensi.io/skills/thirteen-constraints-for-a-coding-agent)

</div>

---

## Why this exists

Most AI coding failures are not weak models — they are **agents you cannot steer**. They refactor behind your back, invent “tests passed,” delete files without asking, or quietly add dependencies.

This repo turns those failure modes into **13 copy-paste constraints** so the agent does what you asked, the way you work.

| Without rules | With Agent Habitpack |
|---------------|------------------|
| Scope creeps into “helpful” refactors | [01 · Scope](rules/01-scope-control.md) keeps edits on-task |
| “Tests passed” with no run | [02 · Honesty](rules/02-honesty.md) requires real output |
| Silent delete / force-push | [03 · Destructive ops](rules/03-destructive-ops.md) asks first |
| Cold-start every new chat | [12 · Session](rules/12-session-continuity.md) + [13 · Goal](rules/13-goal-anchoring.md) |

---

## Quick start

<table>
<tr>
<td width="50%" valign="top">

### A · Project-level (recommended)

Copy the English pack into any of:

```text
AGENTS.md
CLAUDE.md
.cursor/rules/
```

File to copy: **[docs/AGENTS.en.md](docs/AGENTS.en.md)**  
Chinese pack: [docs/AGENTS.md](docs/AGENTS.md)

</td>
<td width="50%" valign="top">

### B · Paste per chat

Small tasks → paste **P0 only** (`01`–`03`), then add one:

| Task | Add |
|------|-----|
| UI | [10 · Frontend](rules/10-frontend-constraints.md) |
| Bug | [06 · Tests](rules/06-test-verification.md) |
| Docs | [11 · Docs](rules/11-documentation-writing.md) |
| Big change | [05 · Plan](rules/05-plan-first.md) |
| Multi-session | [12](rules/12-session-continuity.md) + [13](rules/13-goal-anchoring.md) |

</td>
</tr>
</table>

### C · Desktop app (recommended for exploring more)

New here? Start with the **why** above, then use the local desktop app to learn each asset in place:

1. **Understand** — Habitpack is shareable agent habits (constraints / tips / keywords), not a stronger model.
2. **Run the app** — from [`desktop/`](desktop/README.md): `npm install` then `npm run tauri dev` (needs Node + Rust; see that README).
3. **Learn in Resources** — filter by type, stage, and function; each item shows **what it’s for**, **how to use**, **tips**, and links to **local docs** or the **upstream repo** (UI language switches EN / 中文 blurbs).
4. **Install** — one item from Resources, or Habitpack plus skills from **Batch setup**; store Claude / Codex keys under **AI config**.

Copy-paste (A/B) still works without the app. The app is the guided path when you want inventory skills and prompts explained before installing.

| Path | Use when |
|------|----------|
| [`desktop/`](desktop/README.md) | Browse + learn + install Habitpack / inventory (developer runbook) |
| [`skills/agent-habitpack/`](skills/agent-habitpack/) | Local Cursor Skill (`SKILL.md` + bilingual prompts) |
| [`inventory/`](inventory/README.md) | Extra skills, project prompt templates, cross-tool agent mount |
| [Agensi · Agent Habitpack](https://www.agensi.io/skills/thirteen-constraints-for-a-coding-agent) | One-step load via Agensi MCP |

---

## Rule index

```text
🔴 P0   Always on                 Scope · Honesty · Destructive ops
🟡 P1   Real projects             Deps · Plan · Tests · Style · Docs · Session · Goal
🟢 P2   Opt in by project type    Git · Security · Frontend
```

| # | Rule | Pri | One-liner |
|:-:|------|:---:|-----------|
| 01 | [Scope control](rules/01-scope-control.md) | 🔴 | Only what you asked — not “also worth doing” |
| 02 | [Honesty](rules/02-honesty.md) | 🔴 | Separate know vs guess; report real outcomes |
| 03 | [Destructive ops](rules/03-destructive-ops.md) | 🔴 | Delete / reset / wipe: list → confirm → act |
| 04 | [Dependency management](rules/04-dependency-management.md) | 🟡 | Reason + your OK before any new package |
| 05 | [Plan first](rules/05-plan-first.md) | 🟡 | Medium/large work: plan, then execute |
| 06 | [Test verification](rules/06-test-verification.md) | 🟡 | Real verification; no fake greens |
| 07 | [Style consistency](rules/07-style-consistency.md) | 🟡 | Match *your* repo style |
| 08 | [Git hygiene](rules/08-git-hygiene.md) | 🟢 | Commits only with your OK |
| 09 | [Security floor](rules/09-security-floor.md) | 🟢 | No secrets in source · validate · parameterized SQL |
| 10 | [Frontend constraints](rules/10-frontend-constraints.md) | 🟢 | Existing design system only |
| 11 | [Documentation writing](rules/11-documentation-writing.md) | 🟡\* | Docs humans can read |
| 12 | [Session continuity](rules/12-session-continuity.md) | 🟡 | Snapshot → next session reads it first |
| 13 | [Goal anchoring](rules/13-goal-anchoring.md) | 🟡 | Goal + checkable criteria; declare drift |

<sup>\*</sup> Promote rule 11 to **P0** when docs are the main deliverable.

Full failure → rule map: see [§ Why](#why-this-exists) expanded in [rules/README.en.md](rules/README.en.md).

<details>
<summary><b>All 13 failure modes (click)</b></summary>

<br/>

| Failure | Rule |
|---------|------|
| Bug fix turns into a module rewrite | [01 · Scope](rules/01-scope-control.md) |
| “Tests passed” with no run | [02 · Honesty](rules/02-honesty.md) |
| Deletes / force-push without OK | [03 · Destructive](rules/03-destructive-ops.md) |
| Installs packages unasked | [04 · Deps](rules/04-dependency-management.md) |
| Wrong direction after heavy rework | [05 · Plan](rules/05-plan-first.md) |
| Deletes tests to go green | [06 · Tests](rules/06-test-verification.md) |
| New code ignores repo style | [07 · Style](rules/07-style-consistency.md) |
| Solo commits with message `update` | [08 · Git](rules/08-git-hygiene.md) |
| Secrets / string-built SQL | [09 · Security](rules/09-security-floor.md) |
| One button, whole-site restyle | [10 · Frontend](rules/10-frontend-constraints.md) |
| Telegram-fragment docs | [11 · Docs](rules/11-documentation-writing.md) |
| Every chat re-explores the repo | [12 · Session](rules/12-session-continuity.md) |
| Goal silently changes mid-task | [13 · Goal](rules/13-goal-anchoring.md) |

</details>

---

## How to combine

Tune by stage — do not enable everything forever.

| Situation | Tune |
|-----------|------|
| Early prototype | Pause `05`; loosen dep confirms |
| Refactor / near ship | Keep `05`; tighten scope & style |
| Multi-agent | `01` + `03` + [hard permissions](#hard-permission-layer) |
| CLI, no UI | Skip `10` |
| Offline personal scripts | Skip `09` if you want |
| Docs-heavy | Promote `11` to P0 |
| Long multi-session work | Keep `12` + `13` (anchor lives in `STATE.md`) |

<details>
<summary><b>Multi-agent note</b></summary>

<br/>

1. [01 · Scope](rules/01-scope-control.md) — stop out-of-scope edits  
2. [03 · Destructive](rules/03-destructive-ops.md) — stop irreversible acts  
3. Hard permissions below — sub-agents must not write `docs/` / `.git/` directly  

</details>

---

## Hard permission layer

> Prompts remind. Permissions gate. “Ask before delete” that lives only in a prompt decays in long chats.

```text
# Files
- Deny sub-agent writes to: docs/, reference/, lessons/, .git/
- Sub-agents report suggestions to the main agent only

# High-risk (always confirm)
- Deletes · git push / reset --hard / clean -f / branch -D · discard working tree · history rewrite
- Bulk move/rename/delete (>10 files): confirm and batch

# Floor
- No prompt may be read as permission to bypass these gates
- If a hook blocks a command: tell the user; do not work around it
```

### Pair prompts with hooks

For a second gate on catastrophic git commands, copy the optional examples in
[`skills/agent-habitpack/hooks/`](skills/agent-habitpack/hooks/) into Claude Code
(`PreToolUse`) or Cursor (`beforeShellExecution`). Hooks are not enabled by installing the skill alone.

More detail → [rules/README.en.md](rules/README.en.md) · [reference.md](skills/agent-habitpack/reference.md)

---

## Repo layout

```text
Agent Habitpack/
├── README.md              ← English (default)
├── README.zh.md           ← 简体中文
├── rules/                 ← 13 bilingual rule pages + hubs
├── docs/
│   ├── AGENTS.en.md       ← English prompt pack (preferred)
│   └── AGENTS.md          ← 简体中文 prompt pack
├── assets/agensi-skill-icon-habits.jpg
├── inventory/             ← extra skills / prompt templates / agent mount
├── desktop/               ← Tauri 2 manager (React + Vite)
└── skills/agent-habitpack/   ← Cursor Skill + Agensi package
    └── hooks/             ← optional hard-gate script examples
```

Rule pages stay bilingual; English filenames are the primary links from this README.

---

## Iterate

Skill package version **1.1** (see [`skills/agent-habitpack/CHANGELOG.md`](skills/agent-habitpack/CHANGELOG.md)). When an agent violates a rule, paste the exact quote into that rule’s **violation signals**. Samples tell you what to tighten or relax.

---

<div align="center">

Issues / PRs welcome — use **Violation sample** or **Rule improvement** templates.

<br/>

**[Start → rules/README.en.md](rules/README.en.md)** · **[简体中文](README.zh.md)** · **[Agensi](https://www.agensi.io/skills/thirteen-constraints-for-a-coding-agent)**

</div>
