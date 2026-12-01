# Next.js 15 stack

A canonical Next.js 15 setup with the App Router, React 19, TypeScript (strict), Drizzle ORM, and Tailwind CSS 4. shadcn for UI primitives. React Hook Form + Zod for forms. Vitest + Playwright for tests.

## Files in this stack

| File | Tool | Purpose |
|---|---|---|
| [`AGENTS.md`](./AGENTS.md) | Universal / Codex | Full project guide. The canonical version — other configs reference this. |
| [`CLAUDE.md`](./CLAUDE.md) | Claude Code | Adds sub-agents, skills, plan-mode etiquette, permissions. |
| [`.cursorrules`](./.cursorrules) | Cursor | Condensed rules; the five rules that matter most. |
| [`.windsurfrules`](./.windsurfrules) | Windsurf | Workspace rules with hard prohibitions. |
| [`.github/copilot-instructions.md`](./.github/copilot-instructions.md) | GitHub Copilot | Repo-level instructions for Copilot Chat. |
| [`GEMINI.md`](./GEMINI.md) | Gemini CLI | Project signature with workspace shortcuts. |

## When to use this

- You're starting a Next.js 15 project and want sane defaults
- You're inheriting a Next.js project and want to bring it into line with App Router best practices
- You're switching from Pages Router → App Router

## When NOT to use this

- Pages Router projects (these configs assume App Router)
- Next.js 14 or earlier (use a `nextjs-14` directory instead — feel free to PR)
- Heavy `useEffect`-driven client-side patterns (these configs push hard toward Server Components)

## Opinionated choices baked in

- pnpm, not npm or yarn
- Drizzle, not Prisma
- shadcn, not a component library like MUI
- Vitest, not Jest
- Tailwind 4 with CSS-first config

If your stack differs in any of these, fork the configs and adjust. The structure should still apply.
