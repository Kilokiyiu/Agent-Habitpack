# NestJS stack

NestJS 10+ with TypeScript, TypeORM or Prisma, class-validator, and Jest. One module per feature, constructor DI throughout.

## Files

| File | Tool |
|---|---|
| [`AGENTS.md`](./AGENTS.md) | Universal |

## Opinionated choices

- Module-per-feature
- DTOs as classes (not interfaces)
- Global ValidationPipe + global exception filter
