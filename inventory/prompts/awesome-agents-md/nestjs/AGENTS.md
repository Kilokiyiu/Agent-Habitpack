# NestJS — Agent Guide

NestJS 10+, Node.js 22+, TypeScript (strict), TypeORM or Prisma (project-specific — see `package.json`), Jest for tests.

## Quick commands

- Install: `pnpm install`
- Dev: `pnpm start:dev`
- Build: `pnpm build`
- Test all: `pnpm test`
- Test one file: `pnpm test path/to/file.spec.ts`
- E2E: `pnpm test:e2e`
- Lint: `pnpm lint`
- Format: `pnpm format`

## Project structure

```
src/
  main.ts                 # Bootstrap
  app.module.ts           # Root module
  modules/
    <feature>/
      <feature>.module.ts
      <feature>.controller.ts
      <feature>.service.ts
      dto/
        create-<feature>.dto.ts
        update-<feature>.dto.ts
      entities/
      <feature>.controller.spec.ts
      <feature>.service.spec.ts
  common/
    decorators/
    filters/              # Exception filters
    guards/               # Auth guards
    interceptors/
    pipes/                # Validation pipes (we use the built-in ValidationPipe)
  config/                 # @nestjs/config setups
test/
  app.e2e-spec.ts
```

## NestJS conventions

1. **One module per feature**, not per concern. A feature module owns its controller, service, DTOs, entities.
2. **Use the built-in DI.** Constructor injection. No service locators.
3. **DTOs are class instances** (with `class-validator` decorators), not plain interfaces — the ValidationPipe needs the metadata.
4. **Guards for auth, interceptors for cross-cutting concerns** (logging, transformation), pipes for validation/transformation.
5. **Filter exceptions globally** in `main.ts` via `app.useGlobalFilters(...)`.

## Validation

- `ValidationPipe` set globally with `whitelist: true, forbidNonWhitelisted: true, transform: true`
- Every DTO uses `class-validator` decorators
- Throw domain exceptions from services; let the global filter map them to HTTP

## Database

If using TypeORM:
- Entities under `<feature>/entities/`
- Repositories injected via `@InjectRepository(Entity)`
- Migrations in `src/migrations/`
- Don't use synchronization in production

If using Prisma:
- Single `prisma.service.ts` injecting the client
- Schema in `prisma/schema.prisma`
- Run `pnpm prisma migrate dev` for migrations

(This template assumes one or the other — keep both out of the same project.)

## Testing

- Service tests: pure unit tests with mocked repositories
- Controller tests: use `Test.createTestingModule` with mocked service
- E2E tests: real app, real DB (test DB), via `supertest`

## Patterns we follow

- Repository pattern (TypeORM) or service-as-repository (Prisma)
- Custom decorators for repeated guard + parameter combos (e.g., `@CurrentUser()`)
- DTOs sharable with the frontend via a published type package or schema sync

## Patterns we avoid

- **Service locator**: don't pass the `ModuleRef` around to fetch services. Inject in the constructor.
- **Circular module imports**: a sign the modules aren't bounded correctly. Refactor.
- **Business logic in controllers**: thin controllers, period.
- **Plain interfaces for DTOs**: ValidationPipe needs class metadata.

## Common pitfalls

- **Provider scope**: default is singleton. Switch to `Scope.REQUEST` only when you need per-request state — there's a perf hit.
- **Async module setup**: use `forRootAsync` with `useFactory` when config depends on other services.
- **Global modules** (`@Global()`): use sparingly. They obscure the dependency graph.

## Out of scope

- Don't add Express middleware directly — use NestJS interceptors/guards/filters.
- Don't add Fastify mid-project; the Express adapter is fine for most cases.
