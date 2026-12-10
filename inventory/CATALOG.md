# Catalog (human index)

What is this? A readable index of inventory assets. When do you need it? When browsing what the platform ships. Machine consumers should prefer [catalog.json](catalog.json) (`schema_version` 3: guide fields plus optional `stages` / `functions`).

Counts move as absorbs land; treat `catalog.json` as the live total.

## How to browse

1. **Constraints (seed)** — Habitpack combined packs in `catalog.json` (`docs/AGENTS.en.md` / `docs/AGENTS.md`, `path_root: repo`). The desktop Resources tab shows one Habitpack locale pack at a time based on the UI language. Per-rule pages stay under `rules/` for reading; they are not separate Catalog rows.  
2. Skills under `skills/` — open `ORIGIN.md` then `SKILL.md`.  
3. Prompts under `prompts/awesome-claude-md/` and `prompts/awesome-agents-md/`.  
4. Agent profiles under `agents/`.  
5. Install: [INSTALL.md](INSTALL.md). Desktop **Batch setup** writes Habitpack constraints plus selected inventory skills together.

## Notes field (desktop + tools)

Every `catalog.json` asset has a short `notes` string aimed at day-to-day use: **when to use**, **host prerequisites** (if any), **how it differs from near-duplicates**, and **Habitpack pairing**. The same text is mirrored as `inventory_notes` in each asset’s `ORIGIN.md`. Upstream `SKILL.md` / prompt bodies are not rewritten for style.

### Quick disambiguation

| If you want… | Prefer | Not the same as |
|--------------|--------|-----------------|
| General pre-merge review | `code-review-and-quality` | `chinese-code-review` (slash-only zh talk); `open-code-review*` (needs `ocr` CLI) |
| Hard bug / perf diagnosis loop | `diagnosing-bugs` | `debugging-and-error-recovery` (broader recovery coaching) |
| Discover/install skills | `find-skills` | `using-agent-skills` (meta: which skill to call now) |
| Persistent plan files | `planning-with-files` | `planning-and-task-breakdown` (in-chat tasks) |
| Project `CLAUDE.md` stack template | `prompt.awesome-claude-md.*` (desktop Catalog can install) | `prompt.awesome-agents-md.*` (`AGENTS.md` agent guide) |
| Stitch / Plannotator / FFmpeg / last30days / OCR | matching host family | Markdown-only eng skills — see host bullets in [INSTALL.md](INSTALL.md) |

## Wave summary

| Wave | Sources | What landed |
|------|---------|-------------|
| 1 | Habitpack, superpowers-zh, ok-skills, awesome-claude-md (priority), vvnocode | Seed + zh four + ok core + memory + cross-tool mount |
| 2 | addyosmani-zh, mattpocock, agent-guide, self-ai-spec, awesome-agents-md stacks, more CLAUDE.md templates | Engineering / AGENTS lifecycle skills + more project prompts |
| 3 | mvanhorn/last30days-skill; kajisho5/ffmpeg-skill; google-labs-code/stitch-skills; backnotprop/plannotator; alibaba/open-code-review | Research; FFmpeg; Stitch (`stitch-*`); Plannotator skills; Open Code Review (`open-code-review*`) |

## Link-only (not vendored)

| Topic | Why |
|-------|-----|
| Karpathy guidelines (zh) | Unknown license |
| Tencent awesome-devbuddy | No LICENSE in harvest |
| vercel-labs-agent-skills | No LICENSE file found in harvest |

Full rows live in `catalog.json`.
