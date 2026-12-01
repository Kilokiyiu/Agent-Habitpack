# Next.js 15 — Agent Guide

This is a Next.js 15 application using the App Router, React 19, TypeScript (strict), and Tailwind CSS 4. Read this before writing code.

## Quick commands

- Install: `pnpm install`
- Dev server: `pnpm dev` (uses Turbopack)
- Production build: `pnpm build`
- Run all tests: `pnpm test`
- Run a single test: `pnpm vitest run path/to/file.test.ts`
- Lint: `pnpm lint`
- Typecheck: `pnpm typecheck`
- Format: `pnpm format`

## Project structure

```
app/
  (marketing)/        # Public marketing pages, no auth
  (app)/              # Authenticated app pages — protected by middleware
  api/                # Route handlers (REST endpoints)
  globals.css         # Tailwind imports + design tokens
components/
  ui/                 # Base components from shadcn — DO NOT edit; re-run the CLI
  features/           # Feature-scoped components
lib/
  db/                 # Drizzle schema + migrations
  auth/               # Auth utilities
  utils.ts            # `cn()` and small helpers — keep this file small
hooks/
middleware.ts         # Auth gating
```

## Server vs. client components

This is the highest-leverage decision in every PR.

- **Default to Server Components.** Only add `"use client"` when you need: state, effects, browser APIs, event handlers, or a Client-only library.
- **Pass server data down as props.** Don't fetch in client components if a parent server component can fetch and pass.
- **Server Actions for mutations.** Use `"use server"` actions instead of writing API routes for first-party form submissions.
- **Suspense boundaries** belong around components that fetch — show a skeleton, not a spinner.

If you're tempted to make a parent client just to use a hook, lift the hook into a child instead.

## Data fetching

- Use `fetch` with `cache` and `next.tags` options for HTTP data.
- Use Drizzle directly inside Server Components for database reads. No need for a separate API layer.
- For mutations, use Server Actions with `revalidatePath` / `revalidateTag` to bust the cache.
- Never fetch the same data in both a layout and a page — colocate at the right level.

## Forms

- Server Actions + `useActionState` for the canonical pattern.
- Client validation with React Hook Form + Zod where needed; always re-validate server-side with the same Zod schema.
- Optimistic updates via `useOptimistic`.

## Styling

- Tailwind 4 with CSS-first config (in `app/globals.css`, not `tailwind.config.ts`).
- Use shadcn primitives from `components/ui` — extend them with `className` overrides via `cn()`.
- Design tokens live in `globals.css` as CSS variables. Don't hardcode hex values in components.

## Patterns we follow

- Colocate types with their consumer — only put types in `types/` if they're cross-cutting.
- Named exports only. No default exports except for Next's special files (`page.tsx`, `layout.tsx`, etc.).
- Path alias `@/*` for all imports below `app/`, `components/`, `lib/`, `hooks/`.
- Async/await only — no raw `.then()` chains.
- Use `URL` and `URLSearchParams` instead of string concatenation for URLs.

## Patterns we avoid

- No `getServerSideProps` / `getStaticProps` (those are Pages Router; we're App Router).
- No `useEffect` for data fetching — use Server Components or `use()`.
- No global state libraries unless we have a specific reason. Most state is server state, URL state, or local state.
- No `any` types. Use `unknown` and narrow.

## Testing

- Vitest + Testing Library for components and utilities.
- Playwright for end-to-end (`pnpm e2e`).
- Mock the database with the in-memory Drizzle adapter, not by stubbing the ORM.
- Test the contract, not the implementation. If a test breaks because we renamed an internal function but the user-visible behavior is unchanged, the test is wrong.

## Common pitfalls

- **Hydration mismatches**: Don't render `Date`, `Math.random`, or `window` directly in components used on the server. Use `suppressHydrationWarning` only as a last resort.
- **Cache surprises**: `fetch` is cached aggressively. Use `cache: "no-store"` for user-specific data, or pass `next.tags` and revalidate on mutation.
- **Middleware runs everywhere**: Keep it tiny. Heavy logic belongs in route handlers or layouts.
- **Server Actions are POST endpoints**. Don't put secrets in their arguments — those are visible client-side.

## Out of scope

- Don't add a state management library without discussion.
- Don't add a new ORM. We use Drizzle.
- Don't change the auth flow without checking with the team — it has subtleties around session refresh.

## When in doubt

Prefer the boring solution. The Next.js docs are excellent — quote the relevant section in your PR if a choice is non-obvious.
