---
name: convenciones-document-processing
description: Conventions and gotchas for CarbonBox's document-processing bounded context (Either, Inversify DI, Prisma 7 imports, Docker, gitignore). Consult before touching code under backend/src or docker-compose.yml.
user-invocable: false
---

# CarbonBox project conventions

Background context, not a command — the project-specific rules that already
caused real bugs while this repo was built. Consult before writing or
reviewing code under `backend/src/document-processing/**`,
`docker-compose.yml`, or `.gitignore`.

## Either pattern (mandatory)

- Every `CommandHandler`/`QueryHandler`/service method that can fail returns
  `Either<Error, T>` (`left(...)` / `right(...)` from
  `shared/domain/Either.ts`). **Never** `try/catch` in handlers or
  controllers — the only place an `Either` gets translated to HTTP is
  `BaseController.handle()`.
- When constructing a `Left`, the error type is a `DomainError` subclass
  (`shared/domain/errors/DomainError.ts`), never a type from an external
  validation library. A real bug already slipped through this way:
  `CsvParserService.ts` imported `ValidationError` from `'joi'` instead of
  `@shared/domain/errors/DomainError'` — treat any `import ... from 'joi'`
  as suspect.

## Generated Prisma 7 client (never `@prisma/client`)

`schema.prisma` uses the `"prisma-client"` generator with its own `output`
(`src/generated/prisma/`), so **`@prisma/client` has no real client** — only
a fallback stub typed as `any`. Rules:

- Always import the client and types from relative paths into
  `generated/prisma/{client,models,enums}.js`, never from `@prisma/client`.
- Model types carry a `Model` suffix to avoid colliding with the domain
  classes of the same name: `UploadModel` (not `Upload`), `ActivityDataModel`
  (not `ActivityData`), exported from `generated/prisma/models.ts`.
- The generated Prisma enum `UploadStatus` (from `enum UploadStatus` in the
  schema) also collides by name with the domain `UploadStatus` value object —
  if both need importing in the same file, alias one of them.
- `PrismaClient` requires an explicit driver adapter (`@prisma/adapter-pg`)
  passed to the constructor — v7 has no bundled query engine. See
  `PrismaClientFactory.ts` for the singleton pattern used.

## Dependency Injection (InversifyJS 8)

- `@Controller()` already applies `@injectable()` internally — decorating
  with both throws at runtime (`Cannot apply @injectable decorator multiple
  times`).
- Every constructor parameter on an `@injectable()` class needs its own
  explicit `@inject(SYMBOL)`. TypeScript does not validate this — a missing
  `@inject` only fails when the server actually starts, not at
  `tsc --noEmit`.
- `@Params('id')` is not valid in `@inversifyjs/http-fastify`; the correct
  form is `@Params({ name: 'id' })`.
- Binding symbols live in `backend/src/config/Symbols.ts` and the container
  is assembled in `backend/src/config/DependencyContainer.ts`.

## Docker Compose (development, not production)

- `backend_node_modules` is a named volume, separate from the code bind
  mount — this avoids Windows `node_modules` symlinks corrupting the Linux
  container. But because of that it does **not** auto-resync when
  `package.json` changes: if a dependency is added/removed while containers
  are running, you need `docker compose exec -e CI=true api pnpm install`
  (`CI=true` skips pnpm's interactive confirmation) followed by
  `docker compose restart api worker`.
- LocalStack must stay pinned to `4.4.0` — recent `:latest` tags unified
  community/pro and now require `LOCALSTACK_AUTH_TOKEN`.

## `.gitignore` — watch for unanchored patterns

A pattern like `uploads/` (no leading `/`) matches **any** directory named
`uploads` at any depth, including `frontend/src/app/uploads/` (a real
Next.js route, not a storage folder). Any rule meant for one specific
project directory must be anchored with a leading `/` (`/uploads/`), not
left generic.
