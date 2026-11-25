# 12 · Session continuity (P1)

[简体中文](12-会话连续性.md) | **English**

Read the state snapshot first at session start, then read only what the task needs; write the work-site state back before the session ends. One ~100-line STATE.md replaces the tens of thousands of tokens a cold-start full-repo rescan burns every session.

## Why this rule

Every new session, the agent loses its memory: it does not know where the last session stopped, why a design decision was made, or which files are half-finished. Its default remedy is to rescan the repo, re-read docs, and re-derive those answers — and this loop runs in full every session, costing tens of thousands of tokens plus minutes of waiting to re-derive exactly the same information.

The root cause is not a weak model; it is that three kinds of information are not stored where the agent can read them directly. They change at different speeds, so they live in two files, with prompts governing when to read and write:

| Layer | File | Holds | Update cadence |
|-------|------|-------|----------------|
| Static | `AGENTS.md` project-map section | Directory roles, build/test/run commands, entry files | Nearly never — write once early |
| Dynamic | `STATE.md` (repo root) | Current task, done, in progress, blockers, next steps, key decisions | Before every session ends |
| Rule | This page's prompt | When to read, when to write, what to record | Configured once |

The cost math is simple: reading a ~100-line STATE.md costs a few thousand tokens and seconds, then the agent reads only task-relevant files. A full-repo scan costs tens of thousands of tokens and minutes — repeated every session. The loop only works if clause 3 is honored: progress must be written back, or the next session reads a stale site.

## When to use

Enable if any of these hold:

- The project spans multiple sessions (resuming tomorrow or next week)
- Every session starts with a long re-read of code and directories
- Sessions often die mid-work from context exhaustion, losing progress with them

## Prompt (copy-paste)

```text
[Session continuity]
1. At session start, if STATE.md exists at the repo root, read it fully first,
   then decide which files this task needs; no full-repo scans or aimless
   exploration before reading it.
2. Read in order: files named in the snapshot → entry files → the rest only
   as needed. Read only files directly relevant to this task.
3. Before ending a session (or after each milestone), incrementally update
   STATE.md with six items: current task & stage / completed work (exact file
   paths) / in-progress leftovers / blockers & reasons / next concrete actions /
   key decisions & reasons.
4. "Next steps" must be executable (which file to edit, which command to run) —
   never subject-less phrases like "keep improving".
5. Long-lived facts (build commands, directory roles, dependency versions) go
   in the AGENTS.md project-map section, not STATE.md — keep the state file lean.
6. If the session is about to die from context exhaustion, write progress to
   STATE.md before terminating.
7. STATE.md is a working file, exempt from [Documentation writing] governance
   (it may record in-progress items and decision rationale), but it must not
   become an operations diary and stays out of the docs/ navigation.
```

### Dynamic layer: STATE.md template

```markdown
# STATE.md — project state snapshot
_Last updated: YYYY-MM-DD HH:MM_

## Current task
<one sentence>

## Goal anchor (medium/large tasks; see rule 13)
- One-sentence goal: <what this task must deliver>
- Completion criteria:
  1. <checkable condition 1>
  2. <checkable condition 2>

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

### Static layer: AGENTS.md project-map section (write once)

```text
## Project map (agent must read)
- Directory roles: src/ (source), docs/ (docs), scripts/ (scripts)
- Build: npm run build
- Test: npm test
- Entry file: src/main.ts
- State snapshot: STATE.md (update before every session ends)
```

## Violation signals

- Session opens with heavy directory listing and a dozen task-irrelevant file reads
- At wrap-up, STATE.md still holds last session's content; this session's progress lives only in the chat
- "Next steps" filled with unexecutable phrases like "keep polishing" or "improve UX"
- STATE.md turned into a step-by-step diary ("I opened file x, then…")

## How to tune

- **One-shot scripts / single-session tasks**: skip this rule — a snapshot with no future reader is overhead
- **Long-running projects**: keep it on; write the AGENTS.md project map early
- **Multi-agent**: only the main agent writes STATE.md; sub-agents report progress back to avoid clobbering
- **With rule 11**: governance clause 8 already exempts STATE.md, so the two rules compose cleanly
- **With rule 13**: for medium/large tasks, write the "one-sentence goal + completion criteria" into the STATE.md goal anchor section. The anchor survives across sessions with the snapshot, so every new session automatically resets goal drift once
