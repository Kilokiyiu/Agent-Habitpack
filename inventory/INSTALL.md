# Install inventory assets

What is this? How to wire skills, prompt templates, and the cross-tool agent profile from `inventory/` into common coding agents. When do you need it? When you want to use a catalog item outside this repository. After following the matching section you will have a project- or user-level install you can verify by opening the agent and checking that the skill or rules file appears.

Habitpack core still installs from `docs/AGENTS*.md` and `skills/agent-habitpack/`. Desktop composes a custom pack from the thirteen rules: enable/disable each constraint, or apply constraint presets (All / Minimal / Core safe / Daily coding / Frontend / Docs-focused). **Resources → constraint** and **Batch setup** both expose this picker; install and “switch language on project” write only the selected sections into `AGENTS.md`. Skill mount presets remain separate (which inventory skills to stack). This page covers **additive** inventory only.

## Skills — pick a target

Copy one skill directory (the folder that contains `SKILL.md`) into the destination below. Keep the folder name stable so triggers and docs stay aligned.

| Agent | Typical project path | Typical user path |
|-------|----------------------|-------------------|
| Cursor | `.cursor/skills/<name>/` or project skills dir per current Cursor docs | User skills directory if configured |
| Claude Code | `.claude/skills/<name>/` | `~/.claude/skills/<name>/` |
| Codex | `.agents/skills/<name>/` | `~/.agents/skills/<name>/` (legacy `~/.codex/skills/` may still work) |
| OpenCode | project skills under its docs | `~/.config/opencode/skills/` and shared `~/.agents/skills/` |

Example (Claude Code, project-level, from this repo root):

```bash
mkdir -p .claude/skills
cp -R inventory/skills/diagnosing-bugs .claude/skills/diagnosing-bugs
```

Windows PowerShell:

```powershell
New-Item -ItemType Directory -Force -Path .claude/skills | Out-Null
Copy-Item -Recurse -Force inventory/skills/diagnosing-bugs .claude/skills/diagnosing-bugs
```

### Skill notes

- **chinese-*** skills document explicit slash-style invocation in their descriptions; do not expect silent auto-trigger.
- **planning-with-files** ships shell/PowerShell hooks and scripts. Hooks only help hosts that load them; otherwise the markdown plan workflow still applies.
- **agent-memory-setup** is script-heavy. Prefer its own `SKILL.md` and `setup.ps1` / `setup.sh` over a blind copy of files alone.
- **unslop** includes reference `.webp` images (~1.3MB). Keep them with the skill so visual references resolve; license is CC-BY-4.0.
- **last30days** needs the full folder (`SKILL.md`, `scripts/`, `references/`, `assets/`). Runtime expects Python 3.12+ and may use optional provider API keys; follow upstream `SKILL.md` / setup references—do not treat WebSearch-only output as a successful skill run.
- **ffmpeg-skill** expects a host `ffmpeg` binary. Inventory vendors the skill subset (not the upstream site/tests/full MCP demos).
- **stitch-*** skills need the [Stitch MCP](https://stitch.withgoogle.com/docs/mcp/setup/) configured in the agent host. Prefer installing related skills together (design / build / utilities).
- **plannotator-*** (and `diagram`) are skill docs for the separate Plannotator app; install the app/binary from upstream—this inventory does not vendor the full monorepo.
- **open-code-review** / **open-code-review-delegate** require the host `ocr` CLI (npm `@alibaba-group/open-code-review` or a release binary). Native mode needs a configured LLM provider; delegate mode uses the host agent model. The Go application sources are not vendored here.

### Choosing among similar skills

Use catalog `notes` (and each folder’s `ORIGIN.md` `inventory_notes`) for the full line. Short picks:

| Need | Install |
|------|---------|
| Everyday pre-merge review | `code-review-and-quality` (+ Habitpack) |
| OCR CLI review pipeline | `open-code-review` or `open-code-review-delegate` |
| Zh review phrasing only | `chinese-code-review` (explicit slash) |
| Deep diagnosis loop | `diagnosing-bugs` |
| Spec before code | `spec-driven-development` or Matt `to-spec` / `grill-with-docs` (see notes) |
| Habitpack + multi-tool wiring | mount Habitpack via desktop Agents; optional `agents/cross-tool-mount` |

Strong Habitpack pairs for daily coding (no host binary): `diagnosing-bugs`, `tdd`, `planning-with-files`, `incremental-implementation`, `git-workflow-and-versioning`, `security-and-hardening`, `handoff`, `context-engineering`, `find-docs`.

## Prompt templates

Copy a template into the project root (or merge into an existing file):

```bash
cp inventory/prompts/awesome-claude-md/nextjs/CLAUDE.md ./CLAUDE.md
```

Desktop **Resources** can install the same way: pick a prompt asset, choose source template (`CLAUDE.md` / `CLAUDE.en.md` / `AGENTS.md`), choose the project folder, set the target filename, then install (optional overwrite).

Edit stack-specific paths after copy. Pair with Habitpack for behavior rules; templates are project facts and stack conventions, not a second global constraint pack.

## Cross-tool agent profile

1. Choose Habitpack body (`docs/AGENTS.en.md` or `docs/AGENTS.md`) as the single rule source.  
2. Follow [agents/cross-tool-mount/README.md](agents/cross-tool-mount/README.md) for entry-file mapping.  
3. Optionally add [optional-prefs.example.md](agents/cross-tool-mount/optional-prefs.example.md) as a user overlay.  
4. Optionally install `skills/agent-memory-setup` for shared `.memory/`.

Desktop shortcuts:

- **Resources → agent_profile (cross-tool-mount)** — Apply profile: write Habitpack to Claude Code / Codex / Cursor in one action, optionally install `agent-memory-setup`, optionally copy `optional-prefs.example.md`.  
- **Batch setup → presets** — One-click skill bundles (Habitpack only, Daily coding, Review & debug, Spec & plan, 中文团队, Cross-tool + memory, Stitch design). Presets only pre-select; you still confirm tool/project and click Install selection. The skill list supports the same stage/function filters as Resources.

## Verify

Open the agent in the target project and confirm: the skill name is discoverable or listed, or the rules/prompt file content appears in context. If the host does not list skills, ask it to open `SKILL.md` by path once. This repo has no automated installer tests; verification is path presence plus a manual agent check.
