# Runbook

How to run, test, deploy and debug the service.

## Run locally

```sh
bun install
cp .env.example .env
bun run db:migrate
bun run db:seed        # optional: a demo user and three todos
bun run dev
```

The API is at `http://localhost:3000`, and its documentation at `http://localhost:3000/openapi`.

To use PostgreSQL instead of the default SQLite file:

```sh
docker compose up -d --wait
# in .env: DB_DIALECT=postgres and DATABASE_URL=postgres://postgres:postgres@localhost:54320/app
bun run db:migrate
```

## Test

```sh
bun run verify                      # lint, format check, type check, backlog check, tests
DB_DIALECT=postgres bun test        # the same tests on PostgreSQL (needs compose up)
bun test src/modules/todos          # one folder
```

## Change the database schema

1. Edit `src/db/<dialect>/schema.ts`.
2. `bun run db:generate`, then read the generated SQL.
3. `bun run db:migrate`.

Auth tables are generated: change `src/features/auth/options.ts`, run `bun run auth:generate`, then steps 2 and 3.

## Deploy

The image runs the TypeScript source with Bun as a non-root user.

```sh
docker build -t app .
docker run --rm --env-file prod.env app bun scripts/migrate.ts    # before the new version takes traffic
docker run -d --env-file prod.env -p 3000:3000 app
```

Required in production: `NODE_ENV=production` (the image sets it), `BETTER_AUTH_SECRET` (32 characters or more), `APP_URL`, `DB_DIALECT`, `DATABASE_URL`, and `CORS_ORIGINS` if a browser calls the API.

- With SQLite, mount a volume at `/data` and set `DATABASE_URL=/data/app.sqlite`. Run one instance.
- Behind a proxy or load balancer, set `TRUST_PROXY=true` so the rate limit sees the client's address.
- Point the platform's liveness check at `/health` and its readiness check at `/ready`.
- On `SIGTERM` the server finishes in-flight requests, closes the database and exits 0, within `SHUTDOWN_TIMEOUT_MS`.

To roll back, run the previous image. Migrations are not reversed automatically: a migration that removes something should ship one release after the code stops using it.

## Find out what happened to a request

Every response carries `x-request-id`, and every error body carries `requestId`. Logs are JSON, one object per line, and each line for a request has that ID.

```sh
docker logs app | grep 01a22df9-1dd4-7485-a861-5919e15a4681
```

A request always produces one `request completed` line with `method`, `path`, `status` and `durationMs`. An unexpected error also produces an `unhandled error` line at level 50 with the stack.

## Common failures

| Symptom                                                   | Likely cause                                                                              | Fix                                          |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------- |
| Exits at startup with "Invalid environment configuration" | A variable is missing or malformed. The message lists each one                            | Fix the listed variables                     |
| `/ready` returns 503                                      | The database is unreachable                                                               | Check `DATABASE_URL` and the database itself |
| Every request returns 500 after a deploy                  | Migrations were not applied                                                               | Run `bun scripts/migrate.ts` in the image    |
| Sign-in works but the next request is 401                 | The cookie is not sent: wrong `APP_URL`, or the browser's origin is not in `CORS_ORIGINS` | Set both to the real URLs                    |
| 429 for every user behind a proxy                         | All requests share the proxy's address                                                    | Set `TRUST_PROXY=true`                       |
| Tests fail with "no database answered"                    | `DB_DIALECT=postgres` without a database                                                  | `docker compose up -d --wait`                |
| `bun run verify` fails on the backlog check               | A task changed and the graph was not regenerated                                          | `bun run backlog:graph`                      |
| A commit is rejected                                      | The message is not a Conventional Commit, or lint failed                                  | Follow the message printed by the hook       |
