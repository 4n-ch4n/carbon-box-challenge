# Backend conventions

## Import paths: no `.js` extension

Relative and `@alias/*` imports do **not** need a trailing `.js`, even
though `package.json` declares `"type": "module"`. `tsconfig.json` uses
`moduleResolution: "bundler"`, which resolves extensionless specifiers (and
directory imports to their `index.ts`) without complaint, and `tsx watch`
(used for `pnpm dev`/`pnpm worker`) resolves them the same way at runtime.
Don't add `.js` suffixes when writing or editing imports here.

The one place this doesn't fully apply is Prisma's generated client under
`src/generated/prisma/` — some existing imports into it keep a `.js` suffix
(e.g. `generated/prisma/models.js`) and some don't; that's pre-existing and
out of scope to "fix" unless asked.

## Barrel imports

Every directory with more than one sibling source file has an `index.ts`
barrel (`export * from './X';` per file). Import from the folder, not the
specific file:

```ts
// Do
import { Either, left, right } from '@shared/domain';

// Don't
import { Either, left, right } from '@shared/domain/Either';
```

`config/` and `main/` are the exceptions — their `index.ts` is a real entry
point (Convict config singleton / app bootstrap), not a re-export barrel.

**Exception inside a barrelled folder**: a file importing a *sibling* in the
same folder (e.g. `FileProcessingService.ts` importing `CsvParserService.ts`,
both in `application/services/`) must import that sibling directly
(`from './CsvParserService'`), not through the folder's own barrel
(`from '.'`). Importing a barrel from inside the very folder it re-exports
creates a self-referential circular import — the barrel would need to fully
evaluate the importing file before finishing its own evaluation. This is
safe for type-only imports (erased at compile time) but risky for value
imports, especially with Inversify decorators where evaluation order
matters.
