---
name: implementar-stub
description: Implement the next "Not implemented" stub in the CarbonBox backend or frontend, following the project's Either/DI/Prisma conventions. Use when the user asks to implement a TODO, a stub, or "the next piece" of the scaffold.
---

# Implement a stub

CarbonBox (the document-processing technical test) has dozens of methods
that currently do `throw new Error('Not implemented: ...')`, each paired
with a TODO comment that already describes the expected implementation
step by step. This skill implements one of them properly instead of
guessing at the architecture from scratch.

## Steps

1. If the user didn't name a specific file, find the next unimplemented
   stub: `grep -rn "Not implemented" backend/src frontend/src`.
2. Read the whole file, paying special attention to the TODO comment next
   to the stub — it already lays out the intended steps.
3. Load the `convenciones-document-processing` skill's rules before writing
   code: Either everywhere (no try/catch in handlers/controllers), Prisma
   types imported from `generated/prisma/*`, explicit `@inject(...)` on
   every constructor param.
4. Implement the method. Keep the signature exactly as declared — the
   surrounding handlers/controllers/tests already depend on it.
5. Verify:
   - Backend: `cd backend && pnpm typecheck` — confirm no *new* errors
     versus before (the project currently has known, accepted pre-existing
     errors from an intentionally-deleted `shared/infrastructure/di/`
     folder and `noUnusedLocals` on other still-unimplemented stubs — don't
     try to fix those unless asked).
   - Frontend: `cd frontend && pnpm typecheck` (and `pnpm build` if the
     change touches routing).
   - If the file has a matching test in `backend/src/__tests__/`, run
     `pnpm test`.
6. Report what was implemented, and flag any sub-step from the TODO comment
   that was intentionally left out or needs a follow-up decision.

## Out of scope

Don't touch `backend/src/shared/infrastructure/di/` (deleted on purpose,
being reworked separately) or commit changes — implement and verify only,
unless explicitly asked to do more.
