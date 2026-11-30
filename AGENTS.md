# Agent instructions

A GitHub template for TypeScript web backends on Bun and Elysia 2. Status: see `backlog milestone list` or [the graph](docs/backlog/graph.md).

## Start here

1. Read [the build spec](docs/build-spec.md). It defines the stack, the tree, the rules and the milestones.
2. Read [the library list](docs/libraries.md) for exact package names and versions. Do not guess versions.
3. Read [the backlog guide](docs/backlog/README.md). Work is tracked with Backlog.md: pick from `backlog task list --ready`, keep the task record current, and run `bun scripts/check-backlog.ts` before finishing.
4. Read [the architecture](docs/architecture.md) before changing code, and [the template guide](docs/template-guide.md) before adding or removing a feature, a module or a database. Keep [the feature manifest](docs/feature-manifest.md) in step with what you change.
5. Work on one milestone at a time. End each with `bun run verify` passing and a summary for the maintainer.

## Commands

| Command                  | What it does                                                                        |
| ------------------------ | ----------------------------------------------------------------------------------- |
| `bun run dev`            | Run the server with reload and readable logs                                        |
| `bun run start`          | Run the server as in production                                                     |
| `bun run auth:generate`  | Regenerate the auth table definitions after changing `src/features/auth/options.ts` |
| `bun run db:generate`    | Generate migration files for both dialects after a schema change                    |
| `bun run db:migrate`     | Apply pending migrations to the database in `DATABASE_URL`                          |
| `bun run db:seed`        | Add demo todos to a local database                                                  |
| `bun run verify`         | Lint, format check, type check, backlog check, tests. The definition of done        |
| `bun run fmt`            | Format the project                                                                  |
| `bun run lint`           | oxlint with type-aware rules                                                        |
| `bun run check`          | Type check with `bun check`                                                         |
| `bun run knip`           | Find unused files, exports and dependencies                                         |
| `bun run backlog <args>` | The pinned Backlog.md command                                                       |
| `bun run backlog:graph`  | Regenerate `docs/backlog/graph.md` after any task change                            |

Git hooks format staged files and lint on commit, check the commit message, and run `verify` on push.

## Git

- `main` is the trunk.
- Current mode, set by the maintainer on 2026-11-30: commit directly to `main`, without pull requests and without asking before routine work. The default this replaces is short-lived PR branches with squash merge; return to it when the maintainer says so.
- Commit messages follow Conventional Commits.
- Record a decision in `docs/adr/` when a choice is hard to reverse, surprising without context, or a real trade-off.

## Notifications

Standing policy for the `pushover-notify` skill, set by the maintainer on 2026-11-30:

- Send `pushover done` when a milestone is complete on `main` with CI passing, even if work continues with the next milestone.
- Send `pushover escalate` when the maintainer's input, approval or action is needed.
- Use `--title "bun-elysia-starter"`. Do not notify for individual tasks.

## Safety checkpoints

These still apply in direct-commit mode.

- Before deleting or overwriting files, removing directories, or running any command that may discard local work, ask for explicit approval. Give the exact command, the affected paths or refs, and the consequence. Wait for approval of that specific action.
- The same applies to destructive git operations: reset, clean, restore, rebase, amend, force push, branch or tag deletion, changes to remotes, and any other history rewrite.
- Use local or approved non-production targets for routine work. Get explicit approval for each action that uses production credentials or contacts a production host.

## Rules that are easy to get wrong

- Elysia 2 routes are `(path, hook, handler)`. The 1.x order throws at startup.
- Elysia 2 plugins come from the `@elysia/` scope, never `@elysiajs/`.
- Elysia 2 lifecycle hooks take the scope as the first argument: `.onError("global", fn)`, `.derive("global", fn)`.
- The Elysia 2 error handler has no `code` in its context. Match on the error classes exported by `elysia` (`ValidationError`, `NotFound`, `ParseError`).
- Elysia 2 has no `resolve`. `derive` takes its place and runs after validation. Anything that must run before validation, such as an auth check, goes in `onTransform`.
- Define a route at a prefix's root with the path `""`, not `"/"`. With `"/"` the OpenAPI document lists it with a trailing slash.
- A feature is one folder under `src/features/` whose `index.ts` exports one function, attached by one line in `src/app.ts`.
- `src/db/*/auth-schema.ts` is generated. Change `src/features/auth/options.ts`, then run `auth:generate` and `db:generate`.
- Read a generated SQLite migration before committing it. SQLite cannot add a NOT NULL or foreign-key column to an existing table, and drizzle-kit can emit a statement that fails.
- A route returns an expected error with `status(404, toProblem(...))` and declares that status in its `response` schema. A handler cannot return a mix of a plain object and a `Response`.
- The Eden client turns ISO date strings in responses into `Date` objects. Assert on dates through `app.handle` and the raw JSON.
- Tests run on SQLite by default. `DB_DIALECT=postgres bun test` runs them on PostgreSQL (start it with `docker compose up -d --wait`).
- Pre-release packages are pinned to exact versions.
- Inside package scripts and hooks, call `bun fmt --no-script` and `bun check --no-script`. Without the flag Bun runs the package script of the same name.
- Do not add a dependency that is not in the build spec without an ADR and the maintainer's approval.
- Change backlog records with the `backlog` command, never by editing the markdown. Every task belongs to a milestone, and every milestone has at least one task.

## Other references

- [API conventions](docs/api-conventions.md) and [runbook](docs/runbook.md).
- [Work organization](docs/work-organization.md) and [glossary](GLOSSARY.md): how reports become tasks. The workflow system built on them (dispatcher, review loop) is not built; it resumes when the maintainer decides.
- [Definition of done](.agents/references/definition-of-done.md).
- Third-party skills are in `.agents/skills/`, pinned in `skills-lock.json`. The project owns `skills/design-to-prd`. Their licenses are in `.agents/licenses/`.
- [Legacy design docs](docs/legacy/README.md): superseded, kept for history.
