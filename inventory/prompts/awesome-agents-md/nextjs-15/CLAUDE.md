# CLAUDE.md — Next.js 15

Project guide for Claude Code. Extends [AGENTS.md](./AGENTS.md) with Claude-specific affordances.

> Start by reading [AGENTS.md](./AGENTS.md) for stack conventions, commands, and patterns. This file adds the Claude Code-specific bits.

## Sub-agents available

This repo defines sub-agents in `.claude/agents/`. Use them when:

- `route-builder` — designing a new route's data flow (server/client split, caching strategy)
- `db-migration` — proposing a Drizzle migration; checks that it's reversible and additive
- `component-extractor` — pulling repeated JSX into a shared component, with a focus on prop API design
- `test-writer` — generating Vitest tests against the actual user-visible behavior

Invoke with: `Use the route-builder agent to design the cart page.`

## Skills

Skills in `.claude/skills/`:

- `drizzle-migration` — generate and review Drizzle migrations against the current schema
- `shadcn-add` — add shadcn components and verify the import paths

## Plan mode etiquette

- Use plan mode when you're touching more than 3 files or modifying any auth/payment/migration code.
- Before exiting plan mode, list the test cases your change should pass.
- Don't enter plan mode for a one-line typo fix.

## Tool usage in this repo

- Always use the Bash tool's `pnpm` (never `npm` or `yarn`) — this repo's lockfile is pnpm.
- Prefer `Grep` and `Glob` over `Bash`-grep for code search.
- For long-running commands (`pnpm dev`, `pnpm e2e --ui`), run in background and use the BashOutput tool to check status.

## Permissions

Without asking, you may:
- Run `pnpm test`, `pnpm lint`, `pnpm typecheck`
- Read any file
- Run `pnpm install` after editing `package.json`

Ask first before:
- Running `pnpm db:push` or `pnpm db:migrate` (mutates the dev DB)
- Running `pnpm e2e` (slow, ~3 min)
- Editing `middleware.ts` or anything in `lib/auth/`
- Adding a new dependency

## Commit style

This repo uses Conventional Commits. When you've made changes that are ready to commit, propose a commit message in the format:

```
feat(scope): summary

Body explaining the why, not the what.
```

Don't run `git commit` yourself — propose the message and let me commit.

## Sub-agent communication

When delegating to a sub-agent, include in the prompt:
1. The exact files/symbols involved
2. The behavior change desired (not the implementation)
3. The constraint that affects choice (perf, accessibility, type safety, etc.)

Bad: "Refactor the cart."
Good: "Refactor `app/(app)/cart/page.tsx` to extract the line-item rendering into a Server Component. Constraint: no client-side hydration cost — currently the whole cart is `"use client"` for no reason. Tests in `cart.test.tsx` must continue to pass."
