# Feature manifest

What the template contains, piece by piece: the files each piece owns, the packages and environment variables it brings, where it is wired in, and the tables it owns. The removal recipes in [the template guide](template-guide.md) are driven by this file.

`tests/manifest.test.ts` reads the block below and fails when a listed path, package, environment variable, wiring line or table no longer exists. Whoever adds or removes a piece updates this file in the same change.

Kinds: a **feature** is cross-cutting and lives in `src/features/`; a **module** is business code in `src/modules/`; a **dialect** is one of the two databases; **tooling** is development support.

```yaml
- name: security-headers
  kind: feature
  purpose: Hardening response headers on every response.
  paths: [src/features/security-headers]
  packages: []
  env: []
  wiring:
    ['.use(securityHeadersFeature({ hsts: env.NODE_ENV === "production" }))']
  tables: []
  requires: []
  recipe: Remove a feature

- name: rate-limit
  kind: feature
  purpose: Per-client request limit, enforced before routing and auth.
  paths: [src/features/rate-limit]
  packages: []
  env: [RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS, TRUST_PROXY]
  wiring: [".use(rateLimitFeature(env))"]
  tables: []
  requires: []
  recipe: Remove a feature

- name: openapi
  kind: feature
  purpose: OpenAPI document and UI generated from the route schemas.
  paths: [src/features/openapi]
  packages: ["@elysia/openapi"]
  env: [OPENAPI_ENABLED]
  wiring: [".use(openapiFeature(env))"]
  tables: []
  requires: []
  recipe: Remove a feature

- name: auth
  kind: feature
  purpose: Accounts and cookie sessions with better-auth, a route guard, and GET /v1/me.
  paths:
    - src/features/auth
    - src/db/sqlite/auth-schema.ts
    - src/db/postgres/auth-schema.ts
    - tests/helpers/auth.ts
    - scripts/seed.ts
  packages: [better-auth, "@better-auth/drizzle-adapter"]
  env: [APP_URL, BETTER_AUTH_SECRET]
  wiring:
    [
      "const auth = authFeature({ database, env, logger });",
      ".use(auth.routes)",
    ]
  tables: [user, session, account, verification]
  requires: []
  recipe: Remove auth

- name: todos
  kind: module
  purpose: The example module. Five routes, each todo owned by a user.
  paths: [src/modules/todos, docs/work/todo-pagination]
  packages: []
  env: []
  wiring: [".use(todosModule({ database, guard: auth.guard }))"]
  tables: [todos]
  requires: [auth]
  recipe: Remove the example module

- name: health
  kind: module
  purpose: Liveness and readiness endpoints. Always on.
  paths: [src/modules/health]
  packages: []
  env: []
  wiring: [".use(healthRoutes({ pingDatabase: database.ping }))"]
  tables: []
  requires: []
  recipe: Not removable

- name: sqlite
  kind: dialect
  purpose: SQLite through Bun's built-in driver.
  paths:
    - src/db/sqlite
    - drizzle.sqlite.config.ts
    - src/modules/todos/todos.repo.sqlite.ts
    - src/modules/todos/todos.repo.sqlite.test.ts
  packages: []
  env: [DB_DIALECT]
  wiring: []
  tables: []
  requires: []
  recipe: Choose the database

- name: postgres
  kind: dialect
  purpose: PostgreSQL through Bun's built-in driver.
  paths:
    - src/db/postgres
    - drizzle.postgres.config.ts
    - compose.yaml
    - scripts/postgres-init.sql
    - src/modules/todos/todos.repo.postgres.ts
    - src/modules/todos/todos.repo.postgres.test.ts
  packages: []
  env: [DB_DIALECT]
  wiring: []
  tables: []
  requires: []
  recipe: Choose the database

- name: backlog
  kind: tooling
  purpose: Work tracking with Backlog.md and the script that enforces its conventions.
  paths:
    - backlog
    - docs/backlog
    - scripts/check-backlog.ts
    - scripts/check-backlog.test.ts
  packages: []
  env: []
  wiring: []
  tables: []
  requires: []
  recipe: Remove the backlog

- name: agent-skills
  kind: tooling
  purpose: Third-party and project skills for coding agents.
  paths: [.agents, skills, skills-lock.json]
  packages: []
  env: []
  wiring: []
  tables: []
  requires: []
  recipe: Remove the agent skills
```

## Always present

These are not listed as removable pieces: the env config, logger, request ID, error format, CORS allowlist, body size limit, graceful shutdown, `createApp`, the verify command, hooks and CI. Removing one of them means redesigning the template, not following a recipe.
