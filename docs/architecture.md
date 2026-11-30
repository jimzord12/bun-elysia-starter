# Architecture

How the code is organized, what may depend on what, and what happens to one request from arrival to response.

## The pieces

| Piece            | Where                  | Responsibility                                                                                     |
| ---------------- | ---------------------- | -------------------------------------------------------------------------------------------------- |
| Entry point      | `src/index.ts`         | Reads the environment, builds the real dependencies, starts the server, shuts it down on a signal  |
| Composition root | `src/app.ts`           | `createApp(deps)`: the only place features and modules are attached. Binds no port                 |
| Config           | `src/config/env.ts`    | Validates the environment once. The only file that reads it                                        |
| Shared library   | `src/lib/`             | Logger, request context, error format, `Result`, shutdown. Knows nothing about features or modules |
| Database         | `src/db/`              | One client and schema per dialect, and the migrations                                              |
| Features         | `src/features/<name>/` | Cross-cutting and removable: auth, OpenAPI, rate limit, security headers                           |
| Modules          | `src/modules/<name>/`  | Business code, one folder per area: `health`, `todos`                                              |

## Dependency rules

```
index.ts ──► app.ts ──► features ──► lib, config, db
                   └──► modules  ──► lib, db
```

- `lib` imports from nothing above it.
- A module is used by other code only through its `index.ts`.
- A module receives what it needs from `createApp` as arguments: the database, and the auth guard if its routes need a user. The one type a module imports from a feature is `AuthGuard`.
- Only repo files and scripts import from `src/db`.
- Nothing but `src/config/env.ts` reads the environment, and nothing but `src/lib/logger.ts` imports pino. The linter enforces both.

## Inside a module

Four files, one direction: routes → service → repo.

| File                | Does                                                                                 | Does not                                    |
| ------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------- |
| `<name>.routes.ts`  | HTTP: validates with Zod schemas, calls the service, maps its `Result` to a status   | Hold business rules or SQL                  |
| `<name>.service.ts` | Business rules. Returns `Result` for failures the caller should expect               | Know about HTTP or which database is in use |
| `<name>.repo.ts`    | Declares the storage interface. One implementation per dialect sits beside it        | Leak dialect types to the service           |
| `<name>.schema.ts`  | Zod request and response schemas, and the mapping from a stored record to a response | Return a database row as a response         |

## One request, start to finish

`PATCH /v1/todos/:id` with `{ "completed": true }` from a signed-in user:

1. **Request hooks** (`src/app.ts`, in order). `security-headers` sets its headers. `rate-limit` counts the request for the client's address and stops it with 429 if over the limit.
2. **Routing.** Elysia matches the route in `src/modules/todos/todos.routes.ts`.
3. **Auth** (`src/features/auth/guard.ts`). The transform step looks the session up from the cookie. No session ends the request with 401. This happens before validation, so an anonymous caller never sees a validation error (ADR 0009).
4. **Validation.** Elysia checks `params` against `todoParams` and the body against `updateTodoBody`. A failure becomes a 422 problem response in the global error handler.
5. **Context.** `request-context` has given the request an ID and a logger that carries it; the guard supplies `userId`.
6. **Handler.** The route calls `service.update(userId, id, patch)`.
7. **Service** (`todos.service.ts`). Trims the title if there is one and rejects a blank one with `invalid_title`. Calls `repo.update(userId, id, patch)`.
8. **Repo** (`todos.repo.<dialect>.ts`). Runs one `UPDATE ... WHERE user_id = ? AND id = ? RETURNING *`. A todo that belongs to someone else matches no row, exactly like one that does not exist.
9. **Back up.** The repo returns the row or `null`. The service turns `null` into `err({ type: "not_found" })`. The route maps `not_found` to `status(404, ...)`, `invalid_title` to `status(422, ...)`, and success to the response schema.
10. **Response.** Elysia checks the body against the declared response schema. `request-context` writes one log line with the method, path, status, duration and request ID.

## Errors

There are two kinds, handled differently on purpose.

| Kind       | Examples                          | How it travels                                                                       | Response                                                                |
| ---------- | --------------------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| Expected   | Not found, blank title, bad query | Returned as `Result` by the service, mapped by the route with an exhaustive `switch` | The declared status with a problem body                                 |
| Unexpected | Database down, a bug              | Thrown. Caught by the global handler in `src/app.ts`                                 | 500, logged with the request ID, no internal detail outside development |

Every error body is RFC 9457 problem details plus `requestId`. See [API conventions](api-conventions.md).

Hooks that cannot return a response (the auth transform, the rate limiter) throw `HttpProblemError`, which carries the problem to return. That is the only place an expected outcome is thrown.

## Testing

| Layer               | How                                                                 | Database             |
| ------------------- | ------------------------------------------------------------------- | -------------------- |
| Service             | A hand-written in-memory repo                                       | None                 |
| Repo                | One contract suite run against every implementation                 | Real                 |
| Routes and features | `createTestApp()` and `app.handle(...)` or the Eden client          | Real, empty per test |
| Process             | `tests/server.test.ts` starts the real server and sends it a signal | SQLite in memory     |

Tests run on SQLite by default and on PostgreSQL with `DB_DIALECT=postgres`. CI runs both.

## Where decisions are recorded

`docs/adr/` holds one short record per decision that is hard to reverse or surprising. Read them before changing the thing they describe.
