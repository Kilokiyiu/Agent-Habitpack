# Attribution

What is this? License and source records for vendored trees under `inventory/`. When do you need it? Before redistributing this folder or merging upstream updates.

Habitpack itself remains MIT under `skills/agent-habitpack/LICENSE`.

## Vendored packages

| Local path | Upstream | License |
|------------|----------|---------|
| `skills/chinese-*` | [jnMetaCode/superpowers-zh](https://github.com/jnMetaCode/superpowers-zh) | MIT |
| `skills/` ok-skills subset (`planning-with-files`, `diagnosing-bugs`, `find-docs`, `find-skills`, `tdd`, `codebase-design`, `improve-codebase-architecture`) | [mxyhi/ok-skills](https://github.com/mxyhi/ok-skills) | Apache-2.0 |
| `skills/unslop` | via ok-skills; [Damir Sokolovsky](https://heydamir.design/unslop) | CC-BY-4.0 |
| `skills/agent-memory-setup` | [vvnocode/AGENTS.md](https://github.com/vvnocode/AGENTS.md) | CC0-1.0 |
| `skills/` addyosmani subset | [vinvcn/addyosmani-agent-skills-zh](https://github.com/vinvcn/addyosmani-agent-skills-zh) | MIT |
| `skills/` mattpocock subset | [mattpocock/skills](https://github.com/mattpocock/skills) | MIT |
| `skills/agent-guide` | [wuxiiing/agent-guide](https://github.com/wuxiiing/agent-guide) | MIT |
| `skills/` self-ai-spec subset | [hellyguo/self-ai-spec](https://github.com/hellyguo/self-ai-spec) | Apache-2.0 |
| `skills/last30days` | [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) | MIT |
| `skills/ffmpeg-skill` | [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) | MIT |
| `skills/stitch-*` | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | Apache-2.0 |
| `skills/plannotator*` / `skills/diagram` | [backnotprop/plannotator](https://github.com/backnotprop/plannotator) (`apps/skills/core` + `extra`) | Apache-2.0 OR MIT |
| `skills/open-code-review*` | [alibaba/open-code-review](https://github.com/alibaba/open-code-review) | Apache-2.0 |
| `prompts/awesome-claude-md/*` | [jnMetaCode/awesome-claude-md](https://github.com/jnMetaCode/awesome-claude-md) | MIT |
| `prompts/awesome-agents-md/*` | harvest `awesome-agents-md` (see local clone README) | MIT |
| `agents/cross-tool-mount/` | Adapted vvnocode + Habitpack wiring | mixed (docs first-party; Habitpack MIT body) |

Full upstream license text copies are **not** committed (gitignored under `licenses/` and per-asset `LICENSE*` files). Use this table plus each asset’s `ORIGIN.md` and the upstream repo for the authoritative license text.

## Link-only (not vendored)

| Topic | Upstream | Reason |
|-------|----------|--------|
| Karpathy guidelines (zh) | [MackDing/andrej-karpathy-skills-zh](https://github.com/MackDing/andrej-karpathy-skills-zh) | No LICENSE in harvest |
| Tencent awesome-devbuddy | [Tencent/awesome-devbuddy](https://github.com/Tencent/awesome-devbuddy) | No LICENSE in harvest |
| Vercel agent skills | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | No LICENSE file found in harvest |

## Notices

Retain MIT / Apache-2.0 / CC-BY notices when redistributing. Plannotator skills are dual-licensed (Apache-2.0 OR MIT) per upstream. Keys and provider secrets never belong in this tree.
