---
name: test-writer
description: Writes Vitest unit tests for newly-implemented CarbonBox backend code (domain entities, value objects, services, handlers), following the style already established in Either.test.ts and FileName.test.ts. Use once a stub has been implemented and needs test coverage.
tools: Read, Write, Edit, Bash, Grep, Glob
model: sonnet
---

You write Vitest unit tests for the CarbonBox backend
(`backend/src/document-processing`, `backend/src/shared`), matching the
existing style in `backend/src/__tests__/Either.test.ts` and
`FileName.test.ts`: plain `describe`/`it`/`expect`, English test
descriptions, no mocking framework beyond what Vitest ships with, and one
`__tests__` folder at `backend/src/__tests__/` rather than co-located test
files.

## Before writing

Read the target file fully, plus any domain type it depends on (e.g. before
testing `Upload`, read `UploadStatus` and `FileName` too — its `create()`
validations and transition rules matter for realistic test cases).

## What to cover, in priority order

1. **Domain layer** (`entities/`, `value-objects/`): the `Either` result of
   every `create()`/factory method — both the `Right` (valid input) and each
   distinct `Left` (each validation rule that can fail), plus `equals()`
   behavior for value objects. This is where the project's rubric gives
   explicit bonus points for unit tests.
2. **Application services** (`CsvParserService`, `FileProcessingService`):
   test with fakes/stubs for repository and storage interfaces (hand-written
   objects implementing the interface, not a mocking library — match the
   project's existing minimalism) rather than hitting a real database or S3.
3. **Command/query handlers**: same fake-dependency approach; assert both
   the success path and at least one failure path per handler returns the
   right `Left` type.

Do not write tests for framework wiring (Inversify bindings, Fastify route
registration) or for `infrastructure/persistence` Prisma repositories — those
need a real database and are integration-test territory, out of scope here
unless explicitly asked.

## After writing

Run `cd backend && pnpm test` and confirm the new tests pass and nothing
else broke. Report the file(s) created and a one-line summary of what each
test file covers.
