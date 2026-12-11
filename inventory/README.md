# Platform inventory

What is this? A committed catalog of reusable **skills**, **prompts**, and **agent profiles** that the desktop **agent management** product teaches and installs. When do you need it? When you are adding, absorbing, or attributing inventory content—or installing outside the GUI. After reading this page you can pick an asset, install it, and know its license.

The product entry point is the desktop app ([`../desktop/README.md`](../desktop/README.md)); this tree is the **content pack** behind Resources and Batch setup in that agent manager. Habitpack’s thirteen constraints remain the **seed** under `rules/` and `docs/`. They also appear in `catalog.json` as `constraint` assets (`path_root: repo`) so Resources can preview them beside inventory skills. Everything under `skills/` / `prompts/` is **additive** and attributed to upstream projects. User-imported assets live in the app’s local library and are not part of this tree unless you absorb them on purpose ([SCHEMA.md](SCHEMA.md)).

## Reading order by role

1. **Browse in the product** — run the desktop app and open Resources (preferred for newcomers).  
2. **Browse as files** — [CATALOG.md](CATALOG.md) (humans) or [catalog.json](catalog.json) (tools / desktop).  
3. **Install without the GUI** — [INSTALL.md](INSTALL.md).  
4. **Check licenses** — [ATTRIBUTION.md](ATTRIBUTION.md).  
5. **Field model** — [SCHEMA.md](SCHEMA.md).  
6. **Open an asset** — `skills/`, `prompts/`, or `agents/` (each skill/prompt folder has `ORIGIN.md`).

## Layout

| Path | Type | Contents |
|------|------|----------|
| `skills/` | skill | Vendored `SKILL.md` trees + per-folder `ORIGIN.md` |
| `prompts/awesome-claude-md/` | prompt | Priority CLAUDE.md templates + `ORIGIN.md` |
| `agents/cross-tool-mount/` | agent_profile | Cross-tool mount pattern |
| `CATALOG.md` / `catalog.json` | index | Full asset list |
| `INSTALL.md` | how-to | Cursor / Claude Code / Codex wiring |
| `SCHEMA.md` | meta | Field model and absorb bar |
| `ATTRIBUTION.md` | meta | Upstream licenses and source URLs (full license text copies are gitignored) |

## Pack notes

- Upstream skill bodies are not rewritten for style; provenance and day-to-use clarity live in `ORIGIN.md` (`inventory_notes`) and matching `catalog.json` `notes` (when to use, host deps, near-duplicate picks, Habitpack pairing).  
- `unslop` is **CC-BY-4.0** (not Apache-2.0); keep author credit. Reference images are retained.  
- `planning-with-files` and `agent-memory-setup` include scripts; read their `SKILL.md` before relying on hooks.  
- `last30days` vendors the upstream skill tree (Python research engine + references); optional API keys stay on the host machine, never in this repo.  
- `ffmpeg-skill` is a local FFmpeg tooling skill (host binary required).  
- `stitch-*` skills target Google Stitch via MCP; credentials stay on the host.  
- `plannotator*` / `diagram` are agent skills for the Plannotator review surface; the Plannotator app itself is not vendored here.  
- `open-code-review*` skills wrap Alibaba’s OCR CLI (host install + provider config required); app sources stay upstream.  
- Karpathy guidelines remain link-only (unknown license). See ATTRIBUTION.
