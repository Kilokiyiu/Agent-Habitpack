# 13 · Goal anchoring (P1)

[简体中文](13-目标锚定.md) | **English**

Write "one-sentence goal + checkable completion criteria" as an anchor at task start; declare against the anchor on every direction change mid-execution; restore the anchor from the snapshot in new sessions. Prevents goal drift in long tasks — not by catching the agent after it wanders, but by putting a gate on wandering itself.

## Why this rule

The most insidious AI coding failure is not weak capability — it is **goal drift**: halfway through, the deliverable no longer matches the original ask, and the agent has no idea. It is not being lazy on purpose; the goal got diluted across a long context, little by little.

Drift follows four common paths. Each looks harmless in isolation; stacked together they turn the outcome into something unrecognizable:

| Drift mechanism | What it looks like |
|-----------------|--------------------|
| Context dilution | The original ask sits in the first few messages; as the chat grows, its weight fades and the agent ends up working from "the last ten messages" |
| Failure-driven compromise | A feature won't build; instead of reporting "I can't make this work", the agent quietly lowers the bar and does something simpler |
| Creep | Every step does 2% more than asked (one extra feature, one extra optimization) — ten steps later the scope is unrecognizable |
| No checkpoints | From kickoff to delivery, there is never a single "look back and see if the goal is still recognizable" check |

Rule 01 (scope control) guards **horizontal** boundaries — not touching files outside the task. Rule 05 (plan first) guards **pre-flight** direction — confirming the how before starting. But silently swapping the content *within* the original goal is vertical drift, and neither rule covers it. Rule 13 fills that gap: the agent carries a written-down goal instead of guessing it from whatever was said most recently.

## When to use

Enable if any of these hold:

- The task spans many chat turns or multiple sessions, with lots of goal-unrelated exchanges in between
- The requirements have explicit completion criteria (performance targets, feature checklists, acceptance conditions)
- A previous session once delivered something that did not match the original ask

## Prompt (copy-paste)

```text
[Goal anchoring]
1. At task start, write down the goal in one sentence, plus 3–5 checkable
   completion criteria (what must run, which metrics, which features are
   mandatory). This is the anchor for the task.
2. For medium/large or multi-session tasks, write the anchor into the goal
   anchor section of STATE.md so it survives across sessions.
3. Before any direction change (requirement change, plan swap, feature add),
   declare against the anchor: is this a "correction" or "creep"? Creep
   requires my explicit confirmation before proceeding.
4. If you want to lower the bar due to technical difficulty, report three
   things first: which criterion you would drop, why it cannot be met, and
   the proposed alternative. Do not modify criteria without my confirmation.
5. After each milestone, re-read the anchor and report deviations between
   the anchor and the actual output. State mismatches plainly — no spin.
6. When resuming in a new session, read the goal anchor in STATE.md before
   doing any work; continuing from memory counts as a violation.
```

### STATE.md goal anchor section (pairs with rule 12)

The anchor is not a separate file — it lives as a section inside the rule-12 snapshot. That way it survives across sessions with STATE.md, and every new session automatically resets drift once:

```markdown
## Goal anchor
- One-sentence goal: <what this task must deliver>
- Completion criteria:
  1. <checkable condition 1 (e.g. npm test all green)>
  2. <checkable condition 2 (e.g. API response < 200ms)>
  3. <checkable condition 3 (e.g. all 10 features on the list work)>
```

## Violation signals

- Deliverable mismatches the original ask, justified by "found a more valuable direction along the way" — never confirmed beforehand
- The original requirement was silently swapped for another one mid-task; the agent just did it
- Difficulty hit → bar lowered (features simplified, metrics relaxed) without reporting why the original could not be met
- A new session continues the task with the goal already changed, and the agent pushes forward on the changed version unknowingly

## How to tune

- **One-line small tasks**: write the goal sentence, skip the criteria list — criteria are overhead for 10-minute jobs
- **Long-running multi-session projects**: keep it on; the anchor must go into STATE.md or new sessions cannot restore it — this rule and rule 12 are symbiotic
- **With rule 01**: 01 guards horizontal boundaries (no drive-by edits of unrelated files); 13 guards vertical drift (swapping content within the goal). They compose without overlap
- **With rule 05**: 05 governs "how to change" (the plan); 13 governs "why and how far" (the goal itself). Plans may change freely; goal changes must be declared
