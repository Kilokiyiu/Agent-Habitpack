# Agent profile — cross-tool mount

What is this? An **agent profile** pattern: one constraint body (Habitpack) mounted into multiple coding agents through their native entry files. When do you need it? When the same person or repo uses Claude Code, Codex, Cursor, OpenCode, or similar tools and must not maintain divergent rule forks. After following this page you can choose a mount layout and optionally enable shared project memory via `skills/agent-memory-setup`.

Upstream inspiration: [vvnocode/AGENTS.md](https://github.com/vvnocode/AGENTS.md) (CC0). Habitpack remains the recommended rule **body**; this profile documents **wiring**, not a second copy of the thirteen rules.

## Recommended body

Use this repository’s packs as the single source of truth:

- English: [`docs/AGENTS.en.md`](../../../docs/AGENTS.en.md)  
- 简体中文: [`docs/AGENTS.md`](../../../docs/AGENTS.md)  
- Per-rule pages: [`rules/`](../../../rules/)

Point each tool’s project or user entry at that body (copy, symlink, or `@AGENTS.md` include—whatever the tool supports). Do not fork Habitpack text per tool unless a tool cannot share a file.

## Mount matrix (verified upstream patterns)

Tool versions change. Treat the table as a starting map and re-check vendor docs when wiring.

| Tool | Typical user-level entry | Typical project entry |
|------|--------------------------|------------------------|
| Claude Code | `~/.claude/CLAUDE.md` | `./CLAUDE.md` or `./AGENTS.md` |
| Codex | `~/.codex/AGENTS.md` | `./AGENTS.md` |
| OpenCode | `~/.config/opencode/AGENTS.md` | `./AGENTS.md` |
| Cursor | User Rules in settings | `./AGENTS.md` or `.cursor/rules/` |
| DeepSeek Harness | `~/.dsh/AGENTS.md` (or `$DSH_HOME`) | `./AGENTS.md` |

Canonical skill discovery roots often include `~/.agents/skills/` plus tool-specific skill directories. The vendored skill [`../../skills/agent-memory-setup/`](../../skills/agent-memory-setup/) documents install scripts that symlink memory helpers into several of those roots.

## Optional profile layers

Author-specific preferences from upstream (always reply in Chinese, mandatory dense comments, merge `--no-ff` only, and similar) are **not** Habitpack defaults. Keep them in a separate user or team overlay—see [optional-prefs.example.md](optional-prefs.example.md).

## Related skill

| Skill | Role |
|-------|------|
| `agent-memory-setup` | Shared `.memory/`, SessionStart sync hooks, worktree asset sharing |

## Desktop platform note

The local desktop app (`desktop/`) Catalog lists Habitpack as `constraint` assets (`path_root: repo`). The **Agents** tab mounts Habitpack’s rule body for a selected tool and can stack inventory skills into that tool’s skills directory in the same action (including mount presets such as Daily coding and Cross-tool + memory).

From **Catalog → cross-tool-mount**, you can **Apply profile** to write Habitpack into one or more tools at once, optionally install `agent-memory-setup`, and optionally copy `optional-prefs.example.md` into a project directory.
