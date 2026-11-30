# Template guide

For a person or an agent who has just created a repository from this template and needs to shape it into a project. Each recipe was followed step by step on a scratch copy of the template, and `bun run verify` and `bun run knip` passed afterwards.

[The feature manifest](feature-manifest.md) lists what each piece owns. Read a piece's entry before removing it.

## Rules for every recipe

1. Work on one recipe at a time and finish it before starting the next.
2. After the last step, run `bun run fmt`, then `bun run verify` and `bun run knip`. Both must pass.
3. When the type checker or linter reports a leftover (an unused import, a comparison that can no longer be true), fix what it names. That is the recipe working, not a failure.
4. Remove the piece's entry from `docs/feature-manifest.md` in the same change. `tests/manifest.test.ts` fails until you do.
5. Record the choice in `docs/adr/` when someone might later wonder why the piece is gone.

## Starting a project

Do these in order.

1. **Name it.** Change `name` in `package.json`, the title in `README.md`, and `info.title` in `src/features/openapi/index.ts`.
2. **[Choose the database](#choose-the-database).** Keep PostgreSQL or SQLite and remove the other.
3. **Remove what you do not need.** Features, the example module, the backlog, the agent skills. Recipes are below.
4. **Reset the migrations.** The template's migration history includes steps that are unsafe once a database holds data (see [Migrations that ship with the template](#migrations-that-ship-with-the-template)). A new project has no data, so start clean: delete the `migrations` folder of your dialect under `src/db/`, then run `bun run db:generate` to get one initial migration.
5. **Set the environment.** Copy `.env.example` to `.env`. Generate `BETTER_AUTH_SECRET` with `bunx auth secret` if you kept auth.
6. **Trim CI.** In `.github/workflows/ci.yml`, the parts marked "Template-only" go. The database recipe says which.
7. **Run it.** `bun install`, `bun run db:migrate`, `bun run verify`, `bun run dev`.
8. **Update the docs.** `README.md` status, `docs/libraries.md` if packages changed, and an ADR for the choices made here.

## Recipes for removing

### Remove a feature

For `security-headers`, `rate-limit` and `openapi`. Each is one folder and one line.

1. Delete the folder listed under `paths` in the manifest, for example `src/features/rate-limit`.
2. In `src/app.ts`, delete the feature's `import` line and the `.use(...)` line listed under `wiring`.
3. For each variable under `env`:
   - delete it, with its comment, from the schema in `src/config/env.ts`;
   - delete its line from the `.transform(...)` at the bottom of that schema, if it has one (`OPENAPI_ENABLED` and `TRUST_PROXY` do);
   - delete it, with its comment, from `.env.example`.
4. For each package under `packages`, run `bun remove <package>`.
5. Finish with rule 2.

Order in `src/app.ts` matters for two features: `openapi` must stay after `security-headers`, because it removes the JSON-only content security policy for its own page.

### Remove the example module

Removes `todos`. Do this before removing auth, because todos depends on it.

1. Delete `src/modules/todos` and `docs/work/todo-pagination`.
2. In `src/app.ts`, delete the `todosModule` import and its `.use(...)` line. The chain now ends at the line before it, so move the semicolon there.
3. In `src/db/<dialect>/schema.ts`, delete the `todos` table and the imports only it used.
4. In `scripts/seed.ts`, delete the part that creates todos, or replace it with your own data.
5. Reset the migrations as in step 4 of [Starting a project](#starting-a-project).
6. Finish with rule 2.

### Remove auth

Removes accounts, sessions, the guard and `GET /v1/me`. Any module whose routes use the guard must go first or be rewritten without `userId`; in the template that is `todos`.

1. Delete `src/features/auth`, `tests/helpers/auth.ts` and `scripts/seed.ts` (the seed signs a user up).
2. In `src/app.ts`, delete the `authFeature` import, the line `const auth = authFeature({ database, env, logger });` and the line `.use(auth.routes)`.
3. Delete `src/db/<dialect>/auth-schema.ts` and the `export * from "./auth-schema"` line in `src/db/<dialect>/schema.ts`. If no table remains, leave `schema.ts` holding a comment and `export {};` until you add your first table.
4. In `src/config/env.ts`, delete `APP_URL` and `BETTER_AUTH_SECRET`, the `DEVELOPMENT_SECRET` constant, the `.refine(...)` that requires the secret in production, and the `BETTER_AUTH_SECRET` line in `.transform(...)`. Delete both variables from `.env.example`.
5. In `src/lib/errors.ts`, delete `UnauthenticatedError`. Keep `HttpProblemError`.
6. In `package.json`, delete the `auth:generate` and `db:seed` scripts. In `knip.json`, delete `src/features/auth/auth.cli.ts` from `entry`.
7. Run `bun remove better-auth @better-auth/drizzle-adapter`.
8. In `.github/workflows/ci.yml`, delete the "Sign up and create a todo" step and `BETTER_AUTH_SECRET` and `APP_URL` from `RUN_ENV`.
9. Reset the migrations as in step 4 of [Starting a project](#starting-a-project). With no tables left there is nothing to generate, and `bun run db:migrate` does nothing until there is.
10. Finish with rule 2.

For a project that already holds data, do not reset the migrations. Remove the tables from the schema and let `bun run db:generate` write a migration that drops them, then read it before applying.

### Choose the database

The template runs on both so that CI can test each. A project keeps one. Below, **kept** is the dialect you keep and **dropped** is the other.

1. Delete the dropped dialect's paths from the manifest: `src/db/<dropped>`, `drizzle.<dropped>.config.ts`, and `todos.repo.<dropped>.ts` with its test if the todos module is still there. When dropping PostgreSQL, also delete `compose.yaml` and `scripts/postgres-init.sql`.
2. Replace `src/db/index.ts` with the direct form:

   ```ts
   import type { Env } from "@/config/env";
   import { type SqliteDatabase, createSqliteDatabase } from "./sqlite/client";

   export type Database = SqliteDatabase;

   export function createDatabase(env: Pick<Env, "DATABASE_URL">): Database {
     return createSqliteDatabase(env.DATABASE_URL);
   }
   ```

   For PostgreSQL use `PostgresDatabase` and `createPostgresDatabase` from `./postgres/client`.

3. In `src/config/env.ts` and `.env.example`, delete `DB_DIALECT`. When keeping PostgreSQL, change the default of `DATABASE_URL` to `postgres://postgres:postgres@localhost:54320/app`, the database in `compose.yaml`.
4. Every remaining `database.dialect === "postgres" ? a : b` now fails type checking. Keep the branch for the kept dialect and delete the dropped import. The places are:
   - `src/modules/todos/index.ts`
   - `src/features/auth/auth.ts`
   - `tests/helpers/create-test-app.ts` (in `countRows`)
5. Simplify `tests/helpers/test-database.ts` to the kept dialect:
   - SQLite: create the database with `DATABASE_URL: ":memory:"`, migrate, return it.
   - PostgreSQL: keep the ping check, the migrate call and the truncate loop; drop the SQLite branch and `testDialect`; export the test URL so `tests/server.test.ts` can use it.
6. In `tests/server.test.ts`, delete `DB_DIALECT` from the spawned server's environment. When keeping PostgreSQL, set its `DATABASE_URL` to the test URL instead of `:memory:`.
7. When keeping PostgreSQL, `todos.repo.postgres.test.ts` no longer needs the `testDialect` condition: call `describeTodosRepoContract` directly.
8. In `scripts/migrate.ts` and `scripts/seed.ts`, delete the mention of `env.DB_DIALECT` from the final message.
9. In `package.json`, cut `db:generate` and `auth:generate` down to the kept dialect's half.
10. In `.github/workflows/ci.yml`, delete the `matrix`, the `DB_DIALECT` variable and the "(${{ matrix.dialect }})" in the job name. When keeping SQLite, delete the `docker compose up` step and `TEST_DATABASE_URL`. When keeping PostgreSQL, make that step unconditional, and give the `container` job a PostgreSQL service and a `DATABASE_URL` that points at it.
11. Finish with rule 2. When keeping PostgreSQL, start the database first with `docker compose up -d --wait`.

Check for leftovers with `grep -rniE "<dropped>|DB_DIALECT" src tests scripts package.json .env.example`. Comments aside, it should find nothing.

### Remove the backlog

For a project that tracks work elsewhere.

1. Delete `backlog`, `docs/backlog`, `scripts/check-backlog.ts` and `scripts/check-backlog.test.ts`.
2. In `package.json`, delete the `backlog`, `backlog:check` and `backlog:graph` scripts, and `bun run backlog:check &&` from `verify`.
3. In `.prettierignore`, delete the `backlog/` and `docs/backlog/graph.md` lines.
4. In `AGENTS.md`, delete the backlog step under "Start here", the backlog commands, and the backlog rule under "Rules that are easy to get wrong".
5. Finish with rule 2.

### Remove the agent skills

The template ships third-party skills for coding agents under `.agents/` and one project skill under `skills/`. Nothing in the code depends on them.

1. Delete `.agents`, `skills` and `skills-lock.json`. To keep some, delete only the folders you do not want under `.agents/skills/` and their entries in `skills-lock.json`.
2. In `.prettierignore` and `.oxlintrc.json`, delete the lines that name them.
3. In `AGENTS.md`, delete the references under "Other references".
4. Keep `.agents/THIRD-PARTY-NOTICES.md` and `.agents/licenses/` for as long as any third-party skill remains.
5. Finish with rule 2.

## Recipes for adding

### Add a module

Business code goes in `src/modules/<name>/`. Copy the shape of `todos`.

1. Add the table to `src/db/<dialect>/schema.ts` and run `bun run db:generate`. Read the migration.
2. Write `<name>.repo.ts`, the repo interface, and one implementation per dialect you run. Only repo files import from `src/db`.
3. Write `<name>.service.ts`. It takes the repo, holds the rules, and returns `Result` for failures a caller should expect.
4. Write `<name>.schema.ts` with the Zod request and response schemas. A response schema is not the database row.
5. Write `<name>.routes.ts`. Routes are `(path, hook, handler)`. Declare every status the route can return, map each error with a `switch` that ends in `assertNever`, and use `""` for the prefix root.
6. Export one function from `index.ts` and attach it with one `.use(...)` line in `src/app.ts`. Pass `guard: auth.guard` if the routes need a signed-in user.
7. Test the service with a fake repo, the repo against a real database, and the routes through `createTestApp`.
8. Add an entry to `docs/feature-manifest.md`.

### Add a feature

A feature is cross-cutting and removable: one folder under `src/features/`, one function exported from its `index.ts`, one line in `src/app.ts`.

1. Take configuration as an argument (`env` or a slice of it). Do not read the environment.
2. Keep its tests inside its folder, and make them use only the always-on routes (`/health`, `/ready`, or an unknown path) so they survive the removal of other pieces.
3. If it needs a hook that cannot return a response, throw `HttpProblemError` with the problem to return.
4. Add an entry to `docs/feature-manifest.md` and, if removal needs more than the generic recipe, a recipe here.

### Add an environment variable

1. Add it to the schema in `src/config/env.ts` with a one-line comment and a default where one is safe.
2. Add it to `.env.example` with the same comment. A test fails while the two differ.
3. Read it through the `env` object passed into `createApp`. No other file reads the environment; the linter enforces it.

### Add a table and migration

1. Change `src/db/<dialect>/schema.ts`.
2. Run `bun run db:generate`.
3. Read the generated SQL before committing. For SQLite in particular, adding a `NOT NULL` or foreign-key column to an existing table produces a statement that fails; write the table rebuild by hand, copying the rows across.
4. Apply it with `bun run db:migrate`. The server does not migrate on startup.
5. Never edit a migration that has been applied anywhere.

## Migrations that ship with the template

Two steps in the template's own history are safe only on an empty database:

- **SQLite, `0001`**: drops and recreates `todos` to add the owner column. Existing todos would be lost.
- **PostgreSQL, `0001`**: adds `user_id` to `todos` as `NOT NULL` with no default. It fails if `todos` holds rows.

Step 4 of [Starting a project](#starting-a-project) replaces the history with one clean initial migration, which removes both.

## After the template changes

There is no mechanism yet for bringing later template changes into a project created from it. Until one exists, compare against the template repository by hand.
