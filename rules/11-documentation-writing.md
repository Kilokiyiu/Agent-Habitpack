# 11 · Documentation writing (P1*)

[简体中文](11-文档写作.md) | **English**

> \* Day-to-day: P1. When docs are the main deliverable: treat as **P0**. Cheat-sheets may skip tone clauses (sections 1–7 style rules); governance clauses still apply.

Use this to constrain first-draft project docs. The default AI failure mode is writing for **people who already know the answer** — treating output as a memory index, not an explanation. Every clause below fights that. For **software product landing pages**, a second failure mode appears: a long positioning essay before anyone learns what the product does or how to run it. Section 3a fights that.

When the deliverable is **Simplified Chinese**, also follow [11-文档写作.md](11-文档写作.md) §二补（去 AI 味）: rewrite as a native speaker would; prefer noun parallels over “先…再…” / “A does X, B 负责 Y” padding; no calque metaphors or “库存 skill”-style splices; do **not** fake casual “human” voice (performed oral scenes). Prefer **no** lead-in before a product feature table if unsure. Keep fair exceptions (See-links, real command steps, concrete UI actions).

---

## 1. Principles

1. **Reader model**: someone three months from now (including you), a colleague who missed every discussion, or a stranger. Anything that only lived in chat must be re-explained.
2. **Docs explain; they are not indexes**: body text uses full sentences. Tables/lists support prose — they do not replace it.
3. **Concrete before abstract**: ground every principle in a project-specific example first. No floating jargon.

---

## 2. Language rules

| # | Rule | Bad | Better |
|---|------|-----|--------|
| L1 | **No telegram style**: subject, predicate, connectives (because / so / e.g. / otherwise / this means) | "don't void decision history; don't phase the build sheet" | Full sentences explaining what git owns vs what the doc owns and why |
| L2 | **Term trio** on first use: plain definition + project example + why it matters | "Contract: which log fields?" | Define the handoff, give three fields, explain independent evolution |
| L3 | **Cause pairs**: what + why; never conclusion alone | "Fail: expose bad data early" | Strategy + reason (false negatives vs false positives) |
| L4 | **One new idea per sentence** | Stacked abstractions in one line | Split into two sentences |
| L5 | **Open with a real reader question**, then answer | "Three layers; don't mix" | Why separate run / decision / product layers |
| L6 | **Helpful redundancy OK**: key conclusions may repeat once in prose and a table |
| L7 | **Register metaphors**: bind ("translator", "ladder") to the formal concept on first use |

### L4 rewrite example

Bad: "Above the runtime layer train the decision layer, then abstract into product decomposition."

Better: "This guide climbs two steps: from what this line does (runtime) to why it was designed that way (decision); then turns that design thinking into reusable steps for splitting a new product."

---

## 3. Structure rules

| # | Rule | Note |
|---|------|------|
| S1 | **Three-question open**: what is this? when do I need it? what can I do after? | Full sentences |
| S2 | **Reading paths** by reader role — not a bare file list | "Use it → A→B; change it → C→D; learn → start at E" |
| S3 | **"See xxx" cannot be the only explanation** | Link after a self-contained minimum |
| S4 | **Every summary row implies a full explanation** elsewhere in the same doc | For product feature tables, the explanation is the capability sentence in the row itself — do not demand a second essay per row |
| S5 | **No bare meta titles** ("Boundary", "Shape") — add the scene | |
| S6 | **Pick the doc shape by job** | Tutorial / architecture note → sections 1–2 dominate. **Product / landing README for software** → section 3a dominates |
| S7 | **Capabilities before philosophy** | On a product landing page, say what the software does and how to run it before long “why we exist” essays |
| S8 | **Features in ordinary product language** | Clear module descriptions; no worksheet labels; no forced “human” lead-ins before the table |
| S9 | **Runnable path must be copy-pasteable** | Prerequisites → exact commands → first-session order |
| S10 | **Close with an index, not a speech** | Docs table + license / contribute; keep iteration notes short |
| S11 | **Architecture / layout are optional** | Include them only when they answer a real stranger question; skip when the product is a simple single app with no non-obvious topology |

---

## 3a. Product / landing README (software)

When the doc is a **root README or product landing page for runnable software**, use this shape. Habitpack’s own root README is the in-repo example. The goal is a stranger can understand **what each part is for**, scan capabilities, and run something — without reading a manifesto first.

**Preferred section order**

1. **Title + tagline + badges** — one short tagline; stack/license badges optional.
2. **One product paragraph** — what it is, who it is for, what you can do after installing. Keep it readable prose, not a taxonomy dump. Do **not** open with a glossary / asset-kinds table that the core-features section will repeat.
3. **Core features** — required. Lead-in before the table is **optional**; if unsure, omit it and go straight to Module | Description. If you write one, keep it plain (e.g. “Main modules:”). Do **not** use slogan + verb checklists, rule-demo lines (“The key is A and B: A is for…, B writes…”), or performed casual voice. Define domain terms (`skill`, `constraint`, …) **where they first appear in features** — plain meaning + why they matter here; do not wave at “a bunch of installable skills.” **Architecture** and **project layout** are optional (see below).
4. **Quick start** — prerequisites → install/run commands → suggested first session.
5. **Secondary paths** — “without the GUI”, security notes, multi-client notes — only if they exist.
6. **Docs index + license** — table of deeper docs; contributing / license at the end.

**How to write each core feature**

Write as if explaining to a developer who will use the product — in **ordinary prose**. Say what the module is, when you would open it, and what you can do there. If you name a control (filter, preset), say why it exists. Define domain words the first time they appear in that description.

Do **not** turn the writing process into visible document labels. Forbidden as column titles, headings, or in-cell templates: 「你要用它办的事」「它是什么、怎么帮你」, “Job you are trying to do”, “What it is and how it helps”, or any “need / positioning / how” worksheet columns. Prefer a simple **Module | Description** (or equivalent) table, with one coherent description cell per module.

| Do | Do not |
|----|--------|
| One description cell that names the module, the situation, and the actions | Split every feature into “your job” / “what it is” / “how it helps” columns |
| “Resources is the in-app catalog… When reviewing or planning, narrow by stage so…” | “Resources: filter by type / stage / function” with no meaning |
| Define `skill` briefly where it first appears | “a batch of installable skills / prompt templates” with no meaning |
| Ordinary product language | Meta labels that sound like an internal writing checklist |

Feature cells may be longer than one line when clarity needs it. Clarity beats telegram density here.

**Architecture and project layout (optional)**

Include **architecture** only when runtime topology is non-obvious (multiple services, queues, multi-client sync, clear data boundaries a stranger must see). A single local desktop app with UI + local commands usually needs at most a short stack sentence or a link to the developer runbook — not a mandatory ASCII diagram.

Include **project layout** only when directory roles help a stranger or contributor find the product entry quickly, or when the tree answers “where do I change X?”. Skip a layout dump that repeats the features section in folder form.

When you *do* include either section, keep one intro sentence and make comments / diagram labels name roles, not jargon alone.

**Hard preferences for this shape**

| Do | Do not |
|----|--------|
| Lead with runnable product value and clear terms | Lead with rule encyclopedias or “why the old approach failed” essays |
| Put clear core-feature descriptions above deep rationale | Bury “what can I do” under three philosophy sections |
| Give `cd` / `npm` / `cargo` (or equivalent) that work | “See developer docs” with no command on the landing page |
| Keep deep tutorials linked from the docs index | Paste the entire rules hub into the root README |
| Decide architecture / layout per project | Force architecture + full tree on every software README |

Tutorials, ADR-style notes, and rule pages still follow sections 1–2 and the governance rules. Section 3a does not license telegram-body essays; it licenses **clear product structure** with full sentences in the opening paragraph and in feature descriptions.

---

## 4. Ban list (paste into prompts)

- Abstract meta-words as titles/body with zero explanation
- Three+ consecutive lines without a full sentence
- Tables with no surrounding prose explaining what they are and how to read them (**exception:** product landing Module | Description tables may omit the before-table sentence when the section heading is enough)
- Chains of impersonal commands ("Dictate: inputs/outputs/branch kinds")
- Chat-only abbreviations and code-words dropped into docs
- Links used as a substitute for explanation
- Conclusion paragraphs with no reason
- **Product README that opens with long positioning essays before any features table or run commands**
- **Feature tables whose rows are directory paths or internal code names instead of user-visible capabilities**
- **Feature blurbs that list UI controls (filters, presets) without saying what the module is for**
- **Worksheet-style labels in published docs** (「你要用它办的事」「它是什么、怎么帮你」, “Job you are trying to do”, “What it is and how it helps”, “need / positioning / how” columns)
- **Vague inventory phrases** (“a bunch of skills”, “various templates”) without defining the asset kinds
- **Intro glossary / asset-taxonomy tables that only repeat what core features already explain**
- **Landing pages with no copy-pasteable quick start when the artifact is runnable software**
- **Boilerplate architecture diagrams or directory trees that add no stranger-facing information**
- **Performed “human” voice or rule-demo intros** before feature tables (forced casual scenes; “The key is A and B: A does…, B does…”)

---

## 5. Governance (what to write / not write)

Complements tone rules. Clause 7 can be a hard permission (main agent only writes the docs library).

1. Describe **current** state only — no AI change diaries in docs or comments.
2. Unconfirmed plans (e.g. phase1–5) do not become doc fields.
3. When decision B replaces A, write B and erase A — readers should not sort history vs current.
4. Docs describe architecture, not implementation; point to where code lives.
5. Docs are not changelogs — git owns history.
6. Keep a single nav (`docs/README.md`); register new docs before they exist as orphans.
7. Sub-agents implementing code must not edit the docs library; they propose; the main agent decides and dispatches writes.
8. **State-snapshot exemption**: session handoff snapshots (`STATE.md` and friends) are working files, exempt from clause 1's "current state only" — they may record in-progress items and decision rationale, because they serve the next session's agent, not a human reader. They must not become operations diaries and stay out of the docs/ navigation. See rule 12 ([Session continuity](12-session-continuity.md)).

---

## 6. Pre-submit checklist (agent must self-check)

1. Hide bold and tables — can a cold reader understand the prose?
2. Can someone who knows the project but missed discussions name the topic in 30 seconds from paragraph one?
3. Every new term: definition, example, reason on first use?
4. Every summary row has a full explanation in body text? (Product feature tables: the cell text itself counts.)
5. Any sentence a reader would ask “what does this mean?” with no answer?
6. Any 3+ lines without a full sentence?
7. **If this is a product / landing README:** product pitch is prose (not a glossary dump); feature table has ordinary cells (no worksheet labels); no forced lead-in / performed casual voice before the table; terms in context; quick-start before long rationale; architecture / layout only if earned; docs index for depth.

Fail any item → revise before delivery.

---

## 7. Prompt template (copy-paste)

### 7a. Tutorial / architecture / learning note

```text
Write a [tutorial / architecture note / user guide / learning note] for project [NAME].

Reader: knows the rough goal, joined none of the discussions, remembers none of the
chat abbreviations, metaphors, or decision background. Future-you in three months
is also in scope.

Writing:
1. Full sentences only — no telegram fragments as body text.
2. New abstractions: plain definition → project example → why it matters; one new idea per sentence.
3. Every rule/decision: what + why.
4. Open each section with a real reader question, then answer.
5. Prose before/after every table or list (product Module | Description tables may omit the before-table sentence); key conclusions may repeat once.
6. Nav content must give reading order by role — not a bare file list.

Governance:
1. Current state only — no history of edits or AI action logs.
2. No unconfirmed phase plans in the doc.
3. Replaced decisions: write the new one; delete the old wording entirely.
4. Architecture, not implementation — code is source of truth; docs point the way.
5. Not a changelog; git owns history.
6. If docs/README.md nav is affected, update it in the same change.

Banned:
- Bare meta titles/body (boundary/contract/shape/failure/…)
- 3+ lines without a full sentence
- "See link" as the only explanation
- Chat-only code-words, abbreviations, metaphors without registration

Self-check before delivery (fail any → revise):
□ Prose alone is readable
□ Topic clear in 30s from paragraph one
□ Terms have definition, example, reason
□ Summaries have full body counterparts
□ No 3+ sentence-less lines
□ No obsolete decisions / unconfirmed phases / edit diaries
□ Nav table synced if docs were added/renamed/removed
```

### 7b. Product / landing README (software)

```text
Write or rewrite the product landing README for [NAME] (runnable software).

Reader: a developer (or the named end user) who does not know your jargon.
They want to know what problem each part solves and how to run the product today.

Shape (in order):
1. Title + short tagline + optional stack/license badges.
2. One short product paragraph (prose). No glossary table that duplicates features.
3. Core features (required): Module | Description table; omit the before-table lead-in
   unless you have a plain sentence. No slogan checklists, no rule-demo “key is A/B”,
   no performed casual voice. Each cell: what it is, when you’d use it, what you can do;
   controls with purpose; terms in context. No worksheet headers.
4. Architecture — ONLY if runtime topology is non-obvious; else skip or one stack sentence.
5. Project layout — ONLY if directory roles help find the entry or change sites; else skip.
6. Quick start: prerequisites → copy-paste commands → first-session steps.
7. Secondary only if real: without-GUI path, security notes, multi-client notes.
8. Docs index table + contributing/license.

Writing:
1. Full sentences in the opening paragraph and in feature cells.
2. Think from the developer’s need first, then map UI to that need.
3. Capabilities before philosophy — at most one short “why” after the pitch.
4. Deep tutorials stay linked from the docs index.
5. Current state only; sync docs/README.md if nav changes.

Banned:
- Long positioning essays before features or run commands
- Feature rows that only name directories, crates, or unexplained filter chips
- Vague “skills / templates” with no term definitions
- Mandatory architecture diagram on a simple single-app product
- Landing page with no copy-pasteable quick start
- Telegram-fragment body text

Self-check:
□ Product pitch is prose, not a taxonomy dump
□ No worksheet-style column labels in features
□ No forced / performed lead-in before the feature table
□ Domain terms defined in context on first use
□ Feature descriptions name the module and what you can do there
□ Architecture / layout included only if they earn their place
□ Quick start commands are copy-pasteable
□ Docs index points to depth
```

---

## Why this works

Unreadable AI docs usually fail on **goal**, not talent: maximizing information density (cheatsheets, release notes, design scraps) for people who just left the meeting. You need readers three months later — or strangers.

Good human tutorials simulate a reader asking “do I get this? why? example?” after every sentence. This rule forces that simulation.

Product landing pages fail in three extra ways: (1) a **positioning essay** before anyone learns what to run; (2) a **chrome dump** or **worksheet-shaped table**; (3) a **forced “human” lead-in** that performs casual voice instead of stating modules plainly. Section 3a asks for ordinary product language, optional (often omitted) table lead-ins, precise terms, optional architecture/layout, then quick start and a docs index.
