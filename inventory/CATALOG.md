# Catalog (human index)

What is this? A readable index of inventory assets. When do you need it? When browsing what the platform ships. Machine consumers should prefer [catalog.json](catalog.json) (`schema_version` 1).

Counts move as absorbs land; treat `catalog.json` as the live total.

## How to browse

1. **Constraints (seed)** — Habitpack combined packs in `catalog.json` (`docs/AGENTS.en.md` / `docs/AGENTS.md`, `path_root: repo`). Per-rule pages stay under `rules/` for reading; they are not separate Catalog rows.  
2. Skills under `skills/` — open `ORIGIN.md` then `SKILL.md`.  
3. Prompts under `prompts/awesome-claude-md/` and `prompts/awesome-agents-md/`.  
4. Agent profiles under `agents/`.  
5. Install: [INSTALL.md](INSTALL.md). Desktop **Agents** mounts Habitpack constraints plus selected inventory skills together.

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
