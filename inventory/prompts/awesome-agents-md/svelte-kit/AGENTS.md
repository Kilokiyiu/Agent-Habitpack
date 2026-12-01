# SvelteKit 2 + Svelte 5 — Agent Guide

SvelteKit 2.x with Svelte 5 (runes mode), TypeScript strict, Drizzle ORM, Tailwind 4. pnpm. Vitest + Playwright.

## Quick commands

- Install: `pnpm install`
- Dev: `pnpm dev`
- Build: `pnpm build`
- Preview: `pnpm preview`
- Test: `pnpm test`
- Test one: `pnpm vitest run path/to/file.test.ts`
- E2E: `pnpm test:e2e`
- Lint: `pnpm lint`
- Typecheck: `pnpm check`
- Format: `pnpm format`

## Project structure

```
src/
  routes/
    +page.svelte
    +page.server.ts          # SSR data load + actions
    +layout.svelte
    api/
      <resource>/+server.ts  # Endpoints
  lib/
    server/                  # Server-only code (DB, secrets)
      db/
    components/              # Shared Svelte components
    utils/
  hooks.server.ts            # Auth, request middleware
  app.html
  app.css
```

## Svelte 5 runes

- Use runes (`$state`, `$derived`, `$effect`, `$props`) — not the legacy reactive syntax (`$:`, `let`, `export let`).
- `$state` for mutable state, `$derived` for computed, `$effect` for side effects.
- `$props()` returns the prop object. Destructure: `let { name, count = 0 } = $props();`.
- Don't migrate file-by-file mid-PR — pick a strategy and apply it consistently.

## Routing & data loading

- `+page.server.ts` for server-only data + form actions
- `+page.ts` for universal load (runs both server + client)
- Default to `+page.server.ts` unless you need the load to run on the client too
- Form actions handle mutations; use them instead of `+server.ts` for first-party forms

## Server vs. universal code

- `lib/server/*` is server-only — never imported in client code
- Anything in a `+page.svelte` script tag or `+page.ts` runs on both
- Use `$env/static/private` and `$env/dynamic/private` for secrets — they're tree-shaken from the client

## Forms (progressive enhancement is the default)

```svelte
<form method="POST" action="?/save" use:enhance>
```

`use:enhance` upgrades the form to fetch + replace; without JS, it still works as a real POST. Don't break this pattern.

## Database

- Drizzle in `lib/server/db/`
- Direct DB access from `+page.server.ts` and `+server.ts` is fine — no separate API layer
- Migrations: `pnpm db:generate && pnpm db:push`

## Testing

- Vitest for unit and component tests (with `@testing-library/svelte`)
- Playwright for E2E
- Mock the DB with the in-memory Drizzle adapter

## Patterns we follow

- TypeScript strict everywhere
- Named exports for utilities; default export only when SvelteKit requires it
- Tailwind for styling; no scoped Svelte styles unless we have a specific reason

## Patterns we avoid

- **Stores from `svelte/store`** in new code — Svelte 5 runes replace most use cases
- **Manual `fetch` for first-party endpoints** when a form action would do
- **`onMount` for data fetching** — load functions are the right place

## Common pitfalls

- **Importing server code in client**: SvelteKit will throw at build. The fix is to move the import into `+page.server.ts` or `lib/server/`.
- **Cookies in load functions**: use `cookies` from the load event, not `document.cookie`.
- **State surviving navigation**: SvelteKit reuses components across routes. Use `key` blocks or `afterNavigate` if you need to reset state.

## Out of scope

- Don't add a state management library — runes + URL state cover almost everything
- Don't switch to Svelte 4 syntax mid-project
- Don't add tRPC — form actions + `+server.ts` are sufficient
