# Changelog

## 1.1

Product rename: **Agent Habitpack** (skill id `agent-habitpack`; GitHub `Kilokiyiu/Agent-Habitpack`). Former name: Agent Rules / `coding-agent-guardrails`.

Harder P0 compliance and optional hard gates.

- Scope: declare the expected file list before the first edit; finish with what changed, files, verification, and leftovers.
- Honesty: check lockfiles/docs before inventing APIs; do not mark the task complete if required verification was skipped or failed.
- Destructive ops: broader catastrophic git inventory (`push`, `clean -f`, `branch -D`, discard working tree); after a refusal or hook block, tell the user and wait — do not work around.
- Skill L1 `description`: clearer triggers and explicit do-not-use boundaries for stack-only or sandbox skills.
- Reference: context-layer guidance (always-on vs skills vs hooks) and hook wiring notes for Claude Code / Cursor.
- New optional examples under `hooks/`: `block-dangerous-git.sh` plus install README (not enabled by skill install alone).
- Bilingual prompt packs, rule pages 01–03, and README hubs synced to the above.

## 1.0

Initial Agensi listing: thirteen constraints as a preference pack with bilingual prompts and hard-permission guidance.
