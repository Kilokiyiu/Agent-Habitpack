# 01 · Scope control (P0)

[简体中文](01-范围控制.md) | **English**

The agent does only what you asked — not what it thinks is “also worth doing.”

## Why this rule

Agents default to expanding the task: a bug fix becomes a drive-by refactor; a feature request becomes “also optimize” unrelated modules. In a tiny personal script the cost is low. In long-lived projects and multi-agent setups, scope creep makes diffs unreviewable and changes hard to roll back — the #1 source of AI coding accidents.

## When to use

Always, for every development task.

## Prompt (copy-paste)

```text
[Scope control]
1. Before the first edit, state the expected file list for this task. Only edit
   files on that list unless I explicitly expand scope.
2. Only edit files directly related to this task. Adjacent issues (apparent bugs,
   smells, “easy optimizations”) may be listed as a report — never fixed in-band.
3. Do not delete anything that “looks unused.” List a full inventory and get
   explicit confirmation first. Code you cannot prove unused is treated as used.
4. Do not introduce out-of-scope features, abstractions, or config knobs.
5. When done, list every file actually changed and compare it to the expected
   scope. Explain any file outside that list. Summarize: what changed, which
   files, how it was verified, and anything left undone.
```

## Violation signals

- Diff includes files you never mentioned
- Notes say “also,” “cleaned up,” “while I was there…”
- Deletion reason is “looks unused”
- First edit landed before any expected-file list was stated on a multi-file task

## How to tune

- **Early prototype**: loosen #4 (extra exploration is OK); #1 may be a short verbal list
- **Production / multi-person / multi-agent**: all five on; #5’s inventory check is critical to stop agents colliding

## Hard gate pairing

Prompts alone do not stop out-of-scope edits. For a second gate, declare in-scope paths for the task and use tool hooks or permissions that block writes outside those paths (see the skill [hooks/](../skills/coding-agent-guardrails/hooks/) examples and [reference.md](../skills/coding-agent-guardrails/reference.md)).
