# Libraries

Verified against the npm registry on **2026-11-30**. Next review: **2027-02-28**, or sooner when an item under "Watch" changes.

The versions below are what installs with a 3-day `minimumReleaseAge` gate on that date, tested together on Bun 1.4.5. Where a newer version existed but was too recent for the gate, it is noted.

## Toolchain

| Tool       | Version | Published  | Notes                                                         |
| ---------- | ------- | ---------- | ------------------------------------------------------------- |
| Bun        | 1.4.5   | 2026-11-19 | Runtime, package manager, test runner, `bun fmt`, `bun check` |
| TypeScript | 7.0.2   | 2026-07-08 | Needed for editor support and as a peer dependency            |
| @types/bun | 1.4.5   | 2026-11-20 |                                                               |

## Runtime dependencies

| Package                      | Version    | Published  | Pin   | Notes                                           |
| ---------------------------- | ---------- | ---------- | ----- | ----------------------------------------------- |
| elysia                       | 2.0.0-rc.6 | 2026-11-25 | exact | Release candidate. ADR 0001                     |
| @elysia/openapi              | 2.0.0-rc.1 | 2026-11-04 | exact |                                                 |
| @elysia/cors                 | 2.0.0-rc.1 | 2026-11-05 | exact |                                                 |
| @elysia/eden                 | 2.0.0-rc.1 | 2026-10-28 | exact | Typed client, used in tests                     |
| typebox                      | 1.4.7      |            | caret | Elysia 2 peer (`>= 1.3.35`)                     |
| exact-mirror                 | 1.2.8      |            | caret | Elysia 2 peer (`>= 1.2.7`)                      |
| openapi-types                | 12.1.3     |            | caret | Elysia 2 peer (`>= 12.0.0`)                     |
| zod                          | 4.6.7      | 2026-10-12 | caret | Route schemas, DTOs, env                        |
| drizzle-orm                  | 0.45.4     | 2026-10-08 | caret | Stable line. ADR 0003                           |
| better-auth                  | 1.7.28     |            | caret | 1.7.29 (2026-11-28) was too recent for the gate |
| @better-auth/drizzle-adapter | 1.7.28     |            | caret | Must match the better-auth version              |
| pino                         | 10.4.0     | 2026-10-02 | caret | stdout only, no transports                      |

## Dev dependencies

| Package                         | Version  | Notes                                           |
| ------------------------------- | -------- | ----------------------------------------------- |
| drizzle-kit                     | 0.31.11  | Migrations                                      |
| husky                           | 9.1.7    | Git hooks                                       |
| @commitlint/cli                 | 21.2.4   | 21.3.0 (2026-11-28) was too recent for the gate |
| @commitlint/config-conventional | 21.2.4   |                                                 |
| knip                            | 6.48.0   | 6.49.0 (2026-11-27) was too recent for the gate |
| oxlint                          | 1.95.0   | Interim linter. ADR 0002                        |
| oxlint-tsgolint                 | 7.0.2009 | Type-aware backend for oxlint                   |
| pino-pretty                     | 13.2.0   | Dev log output only                             |

## Tools run without installing

| Tool       | Version | Published  | How                      | Notes                                                                  |
| ---------- | ------- | ---------- | ------------------------ | ---------------------------------------------------------------------- |
| backlog.md | 1.57.4  | 2026-11-22 | `bunx backlog.md@1.57.4` | Work tracking. ADR 0006. Conventions and tool notes in `docs/backlog/` |

## Not installed

| Package                          | Reason                                                                                          |
| -------------------------------- | ----------------------------------------------------------------------------------------------- |
| @elysia/opentelemetry 2.0.0-rc.0 | Pulls in `@opentelemetry/sdk-node ^0.200.0`, which has three high-severity advisories. ADR 0005 |
| elysia-rate-limit 5.1.2          | Runs after the auth guard, so requests rejected with 401 are never limited. ADR 0010            |
| `@elysiajs/*`                    | The Elysia 1.x plugin scope                                                                     |
| eslint, typescript-eslint        | typescript-eslint 8.74 requires TypeScript `<6.1.0`                                             |
| drizzle-orm 1.0.0-rc.6           | Release candidate. ADR 0003                                                                     |

## What was tested

Run on Bun 1.4.5 in a scratch project, not committed:

| Check                                             | Result                                                                             |
| ------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Elysia 2 route with Zod body and response schemas | Valid body returns 200; empty title returns 422 with a structured validation error |
| Eden client against the app instance              | Typed call returns the expected data                                               |
| OpenAPI document at `/openapi/json`               | Contains JSON Schema generated from the Zod schemas, no extra configuration        |
| Drizzle on `bun:sqlite`, in-memory                | Insert and select work                                                             |
| Drizzle on Bun SQL, PostgreSQL 16                 | Insert inside a transaction, rollback leaves the table empty                       |
| pino                                              | JSON to stdout, redaction and child loggers work                                   |
| `bun check` against `tsc`                         | Same errors on the same lines; both pass on the fixed code                         |
| `bun fmt`, `bun fmt --check`, `bun fmt --staged`  | Present in stable 1.4.5                                                            |
| `bun lint`                                        | Absent in stable 1.4.5; present in 1.4.6-canary.1                                  |
| oxlint `--type-aware` on TypeScript 7             | Reports a floating promise; canary `bun lint` reports the same one                 |
| Install with `minimumReleaseAge = 259200`         | Resolves the versions listed above                                                 |

Verified later, in milestone 4: better-auth 1.7.28 on Elysia 2 with both dialects (sign-up, sign-in, sign-out, session lookup, account deletion), and its CLI (`bunx auth@1.7.28 generate`) producing Drizzle table definitions for SQLite and PostgreSQL.

Verified in milestone 6, in CI: the container image (build, migrations, healthcheck, a sign-up and a todo over HTTP, non-root user, exit code 0 on SIGTERM) and `compose.yaml` (the PostgreSQL job starts its database with `docker compose up -d --wait`).

Not run: a bundled build. The container runs the source directly (ADR 0011).

## Audit on 2026-11-30

With `@elysia/opentelemetry` left out, `bun audit` reports one remaining advisory: a moderate issue in `esbuild`, pulled in by `drizzle-kit`. It affects esbuild's development server, which drizzle-kit does not expose, and drizzle-kit is a dev dependency. Recheck at the next review.

## Watch

| Item                      | Trigger                                               | Action                                                                          |
| ------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------- |
| Elysia 2.0.0 stable       | Published under the `latest` tag                      | Move the pins from release candidate to stable                                  |
| `bun lint`                | Ships in a stable Bun release                         | Change the `lint` script, remove oxlint and oxlint-tsgolint                     |
| @elysia/opentelemetry     | Depends on a patched OpenTelemetry SDK                | Add the telemetry feature                                                       |
| Drizzle 1.0               | Stable release                                        | Evaluate the upgrade                                                            |
| `bun check`, `bun fmt`    | Both are about two months old                         | Compare `bun check` with `tsc` in CI until trusted                              |
| Format on save in VS Code | `bun fmt --lsp` is supported (it is refused in 1.4.5) | Replace the run-on-save extension in `.vscode/` with the official Bun extension |
