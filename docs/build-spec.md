# Build Spec 02: Bun + Elysia Backend Starter Template

Audience: the coding agent (Claude Code) that builds this repo.
Owner: reviews every milestone. Do not start a milestone before the previous one is approved.
Spec date: 2026-11-30. Revision 02.

**Status, 2026-11-30: milestones 0 to 7 are complete.** This file is the original plan. Where the build departed from it, the decision records in `docs/adr/` (0007 to 0012) say how and why, and `docs/architecture.md`, `docs/template-guide.md` and `docs/feature-manifest.md` describe the result. Read those for the current state; read this for the intent.

Changes in revision 02:

- Milestone 0 is done. Verified names and versions are in `docs/libraries.md`; deviations are in `docs/adr/`.
- Elysia 2 is pinned to a release candidate, plugins use the `@elysia/*` scope, and routes use the new argument order.
- `bun lint` is not in stable Bun yet. Lint uses oxlint until it is (ADR 0002).
- The OpenTelemetry feature is deferred because its plugin pulls in dependencies with open advisories (ADR 0005).
- The example module is the Todo API from the earlier template design, replacing `notes`.
- Carried over from the earlier template repo: safety checkpoints, git rules, one migration history, workflow docs, glossary, skills.
- Decision records live in `docs/adr/` using the short ADR format from the `domain-modeling` skill.

---

## 0. How to work on this spec

1. Build in the milestone order in section 12. One milestone = one reviewable unit.
2. At the end of each milestone: run `bun run verify`, write a short summary (what was built, what was decided, what is uncertain), then STOP and wait for review.
3. Every non-trivial choice you make that this spec does not dictate goes into `docs/adr/` as a new numbered record.
4. If this spec conflicts with what a tool actually does today, the tool wins. Record the deviation in a decision record and tell the owner in the milestone summary.
5. Do not add dependencies outside section 3 without a decision record and owner approval.
6. All code is AI-generated. Optimize for: small files, explicit wiring, no magic, one obvious place for each thing.

## 1. Goal

A GitHub template repository that every future TypeScript web backend starts from.

- Contains what about 85% of backends need, already wired and tested.
- Every optional feature is isolated so it can be removed by deleting one folder and one wiring line.
- Ships a guide that lets an agent extend or strip the template safely.
- "Easier to remove than add" is the design rule. It only holds if isolation is real, so isolation is tested (milestone 7).

Non-goals: queues and background jobs, caching, file uploads, websockets, email, monorepo setup, frontend. These are future opt-in modules.

## 2. Locked decisions

| Area                                  | Decision                                                                                                                                                  |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Language                              | TypeScript 7, strict                                                                                                                                      |
| Runtime, package manager, test runner | Bun, latest stable 1.4.x                                                                                                                                  |
| Framework                             | Elysia 2, pinned to an exact release candidate until 2.0.0 stable ships (ADR 0001)                                                                        |
| Validation and DTOs                   | Zod (via Standard Schema in Elysia routes)                                                                                                                |
| Typed API client for tests            | Eden (Elysia's typed client). Mandatory                                                                                                                   |
| ORM                                   | Drizzle ORM + drizzle-kit                                                                                                                                 |
| Databases                             | PostgreSQL and SQLite both shipped. One is chosen at project init, the other deleted                                                                      |
| DB drivers                            | Bun built-ins only (Bun SQL for Postgres, `bun:sqlite` for SQLite)                                                                                        |
| Auth                                  | better-auth, as a removable feature                                                                                                                       |
| Logging                               | pino, JSON to stdout, no worker-thread transports                                                                                                         |
| Format, type check                    | Bun built-ins: `bun fmt`, `bun check`                                                                                                                     |
| Lint                                  | oxlint + oxlint-tsgolint, configured in `.oxlintrc.json`. Switch to `bun lint` when it ships in a stable Bun (ADR 0002)                                   |
| Git hooks                             | husky. No lint-staged                                                                                                                                     |
| Commit messages                       | Conventional Commits, enforced by commitlint                                                                                                              |
| Dead code                             | knip, in CI                                                                                                                                               |
| Secret scanning                       | gitleaks, in CI only (not in hooks)                                                                                                                       |
| Error handling                        | custom `Result` type for expected failures, throw for bugs                                                                                                |
| Dependency injection                  | plain factory functions + one composition root. No container library                                                                                      |
| Test DB                               | compose file for Postgres, in-memory for SQLite. No Testcontainers                                                                                        |
| Distribution                          | GitHub template repository                                                                                                                                |
| Example module                        | Todo API, each todo owned by a user                                                                                                                       |
| Migrations                            | One versioned history per dialect covering app and auth tables. better-auth's CLI generates its schema; drizzle-kit generates and applies every migration |
| Git                                   | `main` is the trunk. Short-lived PR branches, squash merge                                                                                                |

## 3. Dependencies

Exact versions and publish dates are in `docs/libraries.md`. That file is the source of truth; this list names the packages.

Runtime:

- `elysia` (v2 release candidate, exact pin)
- Elysia 2 peer dependencies, installed explicitly: `typebox`, `exact-mirror`, `openapi-types`
- `zod`
- `@elysia/openapi`
- `@elysia/cors`
- `@elysia/eden`
- `drizzle-orm` (0.45 stable line, not the 1.0 release candidate; ADR 0003)
- `better-auth` + `@better-auth/drizzle-adapter`
- `pino`

Elysia 2 plugins live under the `@elysia/` scope. The `@elysiajs/` scope is the 1.x line; do not install from it.

Dev:

- `typescript` (v7)
- `@types/bun`
- `drizzle-kit`
- `husky`
- `@commitlint/cli`, `@commitlint/config-conventional`
- `knip`
- `oxlint`, `oxlint-tsgolint` (interim linter and its type-aware backend)
- `pino-pretty` (dev output only, piped in the dev script, never imported in code)

Must NOT be installed (Bun covers them): eslint, typescript-eslint, prettier, biome, lint-staged, jest, vitest, dotenv, nodemon, tsx, ts-node, pg, postgres, better-sqlite3, bcrypt, uuid, node-cron.

### Verified in milestone 0

Tested together on Bun 1.4.5 with TypeScript 7.0.2 in a scratch project:

- Elysia 2 route with Zod request and response schemas: valid input passes, invalid input returns 422 with a structured error.
- Eden client called against the app instance, fully typed.
- OpenAPI document contains real JSON Schema generated from the Zod schemas, with no extra configuration.
- Drizzle on `bun:sqlite` (in-memory) and on Bun SQL against PostgreSQL 16, including a transaction that rolls back.
- pino JSON logging to stdout with redaction and child loggers.
- `bun check` and `tsc` reported the same errors on the same lines, and both pass on the fixed code.
- `bun fmt --check`, `bun fmt --staged`.
- oxlint with `--type-aware` catches a floating promise under TypeScript 7.

### Still unverified. Check in the milestone that first needs it.

1. **better-auth at runtime** (M4). Peer ranges accept the chosen Drizzle version. Mounting on Elysia 2, the guard, and both dialect providers have not been run.
2. **Rate-limit plugin for Elysia 2** (M5). None chosen yet.
3. **pino when bundled** (M6). Only relevant if the container uses a bundled build.
4. **Format on save in VS Code** (M1). Check whether the official Bun extension supports it now.

### Rules that follow from milestone 0

- **Route argument order.** Elysia 2 is `(path, hook, handler)`. The 1.x order `(path, handler, hook)` throws at startup. Most examples online still show the old order.
- **Exact pins for anything pre-release.** No `^` or `~` on Elysia 2 packages.
- **Release-age gate.** With a 3-day `minimumReleaseAge`, a version published in the last 3 days will not install. Pin versions that already pass the gate.
- **No ESLint path.** typescript-eslint requires TypeScript below 6.1, so real ESLint with type-aware rules is not available on TypeScript 7.

## 4. Repository tree

```
AGENTS.md                  # agent rules, single source
CLAUDE.md                  # one line: @AGENTS.md
README.md                  # humans: what this is, quick start
GLOSSARY.md                # shared vocabulary (carried over)
skills-lock.json           # sources and revisions of third-party skills
.agents/                   # third-party skills and references (carried over)
skills/                    # project-owned skills
.claude/
  settings.json            # hook: format + lint after each file edit
.github/
  workflows/ci.yml
  renovate.json            # or dependabot.yml
.husky/
  pre-commit  pre-push  commit-msg
.vscode/
  extensions.json  settings.json
docs/
  architecture.md
  template-guide.md        # how to extend or strip the template
  feature-manifest.md      # machine-checked list of features
  libraries.md             # chosen libs, versions, review date
  runbook.md
  api-conventions.md
  build-spec.md            # this file
  backlog/                 # how Backlog.md is used here, plus the generated graph
  work-organization.md     # workflow rules (carried over)
  work/                    # work packages (carried over)
  legacy/                  # superseded design docs from the earlier template repo
  adr/                     # decision records
src/
  index.ts                 # reads config, builds deps, starts server, handles shutdown
  app.ts                   # createApp(deps): the only place features are wired
  config/
    env.ts                 # Zod schema for env, parsed once, exported typed
  lib/
    result.ts
    errors.ts              # AppError union, problem-details mapping
    logger.ts              # the only file that imports pino
    request-context.ts     # request ID
  db/
    index.ts               # exports the active dialect
    postgres/
      client.ts  schema/  migrations/
    sqlite/
      client.ts  schema/  migrations/
  features/                # removable cross-cutting features
    auth/
    openapi/
    rate-limit/
    security-headers/
  modules/                 # business modules (vertical slices)
    health/
    todos/                 # the example module
      index.ts             # public interface of the module
      todos.routes.ts
      todos.schema.ts      # Zod DTOs
      todos.service.ts
      todos.repo.ts        # repo interface (type only)
      todos.repo.postgres.ts
      todos.repo.sqlite.ts
      todos.service.test.ts
      todos.routes.test.ts
tests/
  helpers/                 # createTestApp, fakes, db setup
  manifest.test.ts         # checks feature-manifest paths exist
scripts/
  check-backlog.ts         # enforces the backlog conventions
  seed.ts
backlog/                   # Backlog.md records: tasks, milestones, drafts
compose.yaml               # postgres for dev and test
Dockerfile  .dockerignore
drizzle.postgres.config.ts  drizzle.sqlite.config.ts
bunfig.toml  tsconfig.json  package.json  knip.json  .oxlintrc.json
commitlint.config.ts
.env.example  .gitignore  .editorconfig
```

### The example module: Todo API

Each todo belongs to the signed-in user. All routes are under `/v1`.

| Route               | Pattern it teaches                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------ |
| `POST /todos`       | Create and return `201`. Validate the body; an invalid title is an expected failure with a typed error |
| `GET /todos`        | Validate and apply a completion filter; return a consistently ordered, paginated list                  |
| `GET /todos/:id`    | Return the owned todo, or map a missing record to `404`                                                |
| `PATCH /todos/:id`  | Validate and persist a partial update; missing todo maps to `404`                                      |
| `DELETE /todos/:id` | Delete the owned todo, return `204`, and verify the row is gone                                        |

- A todo that belongs to another user returns `404`, never `403`, and the row is left intact.
- Deleting an account removes its todos and invalidates its sessions.
- The pagination contract is specified in `docs/work/todo-pagination/`.

## 5. Architecture rules

### 5.1 Layers inside a module

Direction is one way: routes -> service -> repo.

- **routes**: HTTP only. Elysia 2 argument order is `(path, hook, handler)`. Validate input with Zod DTOs, call the service, map `Result` to a status code. No business rules, no SQL.
- **service**: business rules. Returns `Result<T, E>` for expected failures. Knows nothing about HTTP or about which database is used.
- **repo**: data access. `todos.repo.ts` is a type. Each dialect has its own implementation file. Only repo files import from `src/db/`.
- **schema**: Zod DTOs for requests and responses. Response DTOs are separate from DB row types; never return a DB row directly.

### 5.2 Module boundaries

- A module is imported by other code only through its `index.ts`.
- Enforce with a lint rule (`no-restricted-imports` or equivalent) that blocks deep imports across modules.
- `lib/` may be imported by anything. `lib/` imports nothing from `modules/` or `features/`.
- `features/` may import `lib/`, `config/`, `db/`. Modules may depend on a feature only through what `createApp` passes in.

### 5.3 Dependency injection

- Every service and repo is created by a factory function that receives its dependencies as one object: `createTodosService({ repo, logger })`.
- `createApp(deps)` in `app.ts` is the only place where features and modules are attached to Elysia.
- `index.ts` builds the real dependencies. Tests build their own and pass fakes for what they need.
- No module-level singletons except the parsed env. No `mock.module` in tests unless there is no other way; needing it means the wiring is wrong.

### 5.4 Result type

`src/lib/result.ts`, about ten lines:

```ts
export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
export const ok = <T>(value: T) => ({ ok: true, value }) as const;
export const err = <E>(error: E) => ({ ok: false, error }) as const;
```

- No method chaining, no wrapper class. Callers use `if (!res.ok)`.
- Expected failures are tagged unions: `{ type: "not_found" } | { type: "conflict"; field: string }`.
- Expected failure (not found, conflict, forbidden, validation): return `err(...)`.
- Bug or infrastructure failure (DB down, invariant broken): throw. The global handler logs it and returns 500.
- Each route maps error tags to statuses with an exhaustive `switch`, so adding a new error tag fails type check until it is handled.

### 5.5 Errors over HTTP

- One response shape for every error: RFC 9457 problem details (`type`, `title`, `status`, `detail`, `instance`) plus `requestId`.
- Validation errors use the same shape with a list of field issues.
- One global `onError` in `app.ts`. It never leaks stack traces or internal messages outside development.

### 5.6 Request ID and logging

- Each request gets an ID: take `x-request-id` if present and well-formed, else generate one. Return it in the response header.
- Each request gets a child logger carrying the request ID. Handlers and services log through that, never through `console`.
- One log line per finished request: method, path, status, duration, request ID.
- pino redaction configured for: authorization and cookie headers, passwords, tokens, secrets.
- Lint rule: `no-console` is an error everywhere except `scripts/`.

### 5.7 Config

- `src/config/env.ts` parses `Bun.env` with a Zod schema once at startup. Invalid config stops the process with a readable message listing every problem.
- No other file reads `process.env` or `Bun.env`. Enforce with a lint rule if possible.
- `.env.example` lists every variable in the schema. A test compares the two so they cannot drift.

### 5.8 Lifecycle

- `GET /health` (process is up) and `GET /ready` (database reachable).
- On SIGTERM and SIGINT: stop accepting requests, let in-flight requests finish with a timeout, close the database, exit 0.

## 6. Databases

- Drizzle table definitions are dialect-specific, so the two dialects are fully parallel: own client, schema, migrations, drizzle config.
- `src/db/index.ts` picks the active dialect. In the template itself it switches on `DB_DIALECT` (`postgres` or `sqlite`) so CI can test both. The "choose database" recipe removes the switch and the unused folder.
- Each repo has one implementation per dialect behind the same interface. Services never know which one runs.
- A shared repo contract test runs the same assertions against both implementations.
- Postgres tests: every table is emptied before each test (ADR 0007). SQLite tests: a fresh in-memory database per test.
- Migrations are generated by drizzle-kit and committed. Never edit an applied migration.
- One migration history per dialect holds both app and auth tables, so the todo owner foreign key and the auth table it references stay in one order. better-auth's CLI generates its Drizzle schema; drizzle-kit owns generating and applying migrations.
- `scripts/seed.ts` creates local demo data for the active dialect.
- `compose.yaml` provides Postgres for dev and tests. The test script must fail with a clear message when Postgres is selected but not reachable.

## 7. Features (all removable)

Each feature lives in `src/features/<name>/`, exports one Elysia plugin from its `index.ts`, and is attached by exactly one line in `app.ts`.

| Feature          | What it does                                                                                                                                | Notes                                                                                                                                                                                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| auth             | better-auth mounted under a prefix, plus a guard that resolves the session, returns `401` when required, and passes the user ID to handlers | Cookie sessions, email and password sign-up. `GET /me` for the profile. Owns its tables in both dialect schemas. Removing auth also removes todo ownership; the removal recipe must cover that, including a schema migration for projects with existing data |
| openapi          | Serves the OpenAPI document and UI, generated from Zod DTOs                                                                                 | Disabled or protected in production via env                                                                                                                                                                                                                  |
| rate-limit       | Per-IP limit with sane defaults                                                                                                             | Prefer a maintained Elysia 2 plugin; if none, a small in-memory limiter. Decision record either way                                                                                                                                                          |
| security-headers | Sets standard security headers                                                                                                              | A few lines, no dependency                                                                                                                                                                                                                                   |
| telemetry        | OpenTelemetry tracing                                                                                                                       | Deferred. Not built until the plugin depends on a patched SDK (ADR 0005)                                                                                                                                                                                     |

Always on, not removable: CORS with an allowlist from env, body size limit, request ID, error handler, health endpoints.

### Feature manifest

`docs/feature-manifest.md` has one entry per feature and per example module with these fields:

- name
- purpose (one line)
- files and folders it owns
- dependencies it brings (package names)
- env variables it needs
- the wiring line in `app.ts`
- database tables it owns, per dialect
- removal steps
- how to confirm removal worked

`tests/manifest.test.ts` parses the manifest and fails if a listed path does not exist, a listed package is not in `package.json`, or a listed env variable is not in the env schema. Keep the manifest in a format that is easy to parse (a fenced data block per feature is fine).

## 8. AI and documentation files

### AGENTS.md (under about 100 lines)

Contains, in this order:

1. What this repo is, in two lines.
2. Commands: dev, verify, test, db generate, db migrate, seed.
3. Definition of done: `bun run verify` passes, manifest updated if a feature changed, decision record added if a choice was made. The fuller checklist is `.agents/references/definition-of-done.md`.
4. Git: `main` is the trunk; short-lived PR branches; squash merge; Conventional Commits.
5. Safety checkpoints: ask for explicit approval, naming the exact command and what it affects, before deleting or overwriting files, any destructive git operation (reset, clean, rebase, amend, force push, branch or tag deletion), and any action that touches production.
6. Hard rules, each one line (the rules from section 5 that a linter cannot enforce).
7. Where things go: a short map of `src/`.
8. Pointers: architecture, template guide, API conventions, decision records, work organization, glossary, skills.

Rules that a linter, type check, or test already enforces do not get repeated here. `CLAUDE.md` contains only `@AGENTS.md`.

### .claude/settings.json

A post-edit hook that runs `bun fmt` and the linter on the edited file, so the agent sees lint errors immediately.

### docs/

- `architecture.md`: components, boundaries, request flow from HTTP to DB and back, one worked example using the todos module.
- `api-conventions.md`: `/v1` prefix, pagination shape, date format (ISO 8601 UTC), ID format, error shape, naming.
- `runbook.md`: run locally, run tests, migrate, deploy the container, read logs by request ID, common failures.
- `libraries.md`: each chosen library, version, why, verified date, next review date (3 months out). Mark the young ones: Elysia 2, `bun check`, `bun lint`, `bun fmt`.
- `adr/`: one short file per decision, numbered `0001-slug.md`. Format: a title and one to three sentences on context, decision and reason; add status, options or consequences only when they carry information. A new record supersedes an old one, it never rewrites it.
- One home per fact. If two docs would say the same thing, one links to the other.

### docs/template-guide.md

Written for an agent that has just been asked to start a project from this template.

1. **Init checklist**: rename the project, choose the database, remove unwanted features, set env, run verify, delete template-only CI jobs, record choices in a decision record.
2. **Recipes**, each as numbered steps with a verify step at the end:
   - choose Postgres or SQLite
   - remove a feature (generic, driven by the manifest)
   - remove the example module
   - add a business module
   - add a new removable feature
   - add an env variable
   - add a table and migration
3. **Rule**: whoever adds or removes a feature updates the manifest in the same change.

### README.md

For humans: what the template is, the stack, quick start in five commands, link to the template guide.

## 9. Scripts, hooks, CI

### package.json scripts

- `dev`: run with watch, pretty logs (added in M2 with the entry point)
- `start`: run for production (added in M2)
- `lint`: `oxlint --type-aware` (becomes `bun lint` later; one-line change)
- `fmt`: `bun fmt --no-script`, and `fmt:check`: `bun fmt --no-script --check`
- `check`: `bun check --no-script`
- The `--no-script` flag matters: without it Bun runs the package script of the same name. Files the formatter must not touch are listed in `.prettierignore`, which `bun fmt` reads.
- `test`: `bun test`
- `knip`: `knip`
- `backlog:check`: `bun scripts/check-backlog.ts`
- `verify`: lint, fmt:check, check, backlog:check, test, in that order, failing fast
- `db:generate`, `db:migrate`, `db:seed` for the active dialect
- `prepare`: `husky`

`verify` is the single definition of done. Hooks and CI call it; they do not re-list its steps.

### Hooks

- `pre-commit` (fast): `bun fmt --staged`, then `bun run lint` on the whole project (oxlint takes milliseconds)
- `commit-msg`: commitlint
- `pre-push`: `bun run verify`

### CI (GitHub Actions)

- Install with a frozen lockfile.
- `bun run verify` as a matrix over `DB_DIALECT`: postgres (with a Postgres service container) and sqlite.
- `knip`
- gitleaks
- dependency audit
- Docker image builds
- Mark clearly which jobs are template-only (the dialect matrix, the removal drill) so the init recipe can delete them.

### Tooling config

- `tsconfig.json`: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`, `noImplicitOverride`, `noFallthroughCasesInSwitch`. Path alias `@/*` to `src/*`.
- `bunfig.toml`: `[install] minimumReleaseAge` set to 3 days (the value is in seconds), test coverage settings. Verified dependency versions must already be older than the gate.
- Lint config in `.oxlintrc.json`. `bun lint` reads the same file, so the later switch changes only the script. Include type-aware rules, at minimum no floating promises and no misused promises.
- Pin the Bun version (`packageManager` field and CI). Commit `bun.lock`.
- Renovate or Dependabot with a cooldown that matches `minimumReleaseAge`, otherwise it opens PRs that cannot install.
- `.vscode/`: recommend a run-on-save extension wired to `bun fmt`, unless the official Bun extension now supports format on save. Check first.

## 10. Testing rules

- Tests live next to the code. Cross-module API tests and helpers live in `tests/`.
- Service tests: fakes for the repo, no database.
- Repo tests: real database, both dialects, shared contract.
- Route tests: `createTestApp()` + Eden client, asserting status, body shape, and error shape.
- No test depends on another test or on execution order.
- No network calls in tests. External services are injected and faked.
- Every bug fix comes with a test that failed before the fix.

## 11. Container

- Multi-stage `Dockerfile` on the official Bun image, production dependencies only in the final stage, runs as a non-root user, has a healthcheck against `/health`.
- Decide between running TypeScript directly and a bundled build; record the decision. If bundling, confirm pino and better-auth work when bundled.
- `.dockerignore` excludes tests, docs, git, env files.

## 12. Milestones

Each ends with: `bun run verify` green, a summary, STOP for review.

**M0. Verify and record (no application code). Done in revision 02.**

- Output: `docs/libraries.md`, ADRs 0001 to 0005, this spec revision.
- Accept: owner can see exact package names and versions, and every fallback is explained.

**M1. Skeleton and guardrails**

- package.json, tsconfig, bunfig, lint config, scripts, husky hooks, commitlint, knip, `.claude` hook, `.vscode`, AGENTS.md, CLAUDE.md, minimal CI running verify.
- Accept: a deliberately bad commit is blocked by each hook; CI is green on an empty app.

**M2. Core runtime**

- env, logger, result, errors, request context, `createApp`, `index.ts` with graceful shutdown, health module, CORS, body limit, global error handler.
- Accept: tests prove the error shape, request ID propagation into logs and response, invalid env fails startup, shutdown closes cleanly.

**M3. Databases and example module**

- Both dialects, drizzle configs, migrations, `db/index.ts` switch, todos module full slice (five routes, without ownership yet), repo contract test, seed script, compose file, `/ready`.
- Accept: the same test suite passes with `DB_DIALECT=postgres` and `DB_DIALECT=sqlite`.

**M4. Auth**

- better-auth feature for both dialects, guard, `GET /me`, todo ownership, auth tables folded into the one migration history.
- Accept: tests cover sign up, sign in, sign out, each todo route with and without a session, a second user getting `404` on someone else's todo with the row intact, and account deletion removing the user's todos and sessions.

**M5. Remaining features**

- openapi, rate-limit, security-headers. Telemetry only if ADR 0005 has been lifted.
- Accept: the OpenAPI document contains real schemas for todo routes; rate limit returns the standard error shape.

**M6. Delivery**

- Dockerfile, full CI (matrix, knip, gitleaks, audit, image build), Renovate or Dependabot.
- Accept: the image runs, answers `/health`, and shuts down cleanly on SIGTERM.

**M7. Docs and the removal drill**

- architecture, api-conventions, runbook, README, template-guide, feature-manifest, manifest test.
- Removal drill: for each feature and for each dialect, follow the written recipe on a scratch branch and run verify. Fix the recipe or the isolation until it passes without improvising. Add the drill as a template-only CI job if practical.
- Accept: every feature can be removed, and either database chosen, by following the guide exactly.

## 13. Out of scope for this spec

- Mechanism for pushing later template updates into projects already created from it. To be designed after the first real project is built on the template.
- The workflow system from the earlier design: Backlog.md conventions, closed-loop review, task dispatcher, continuous improvement and self-healing. The agreed rules so far are preserved in `docs/work-organization.md` and `docs/legacy/`. Resume after milestone 7.
- Queues, caching, uploads, websockets, email.
