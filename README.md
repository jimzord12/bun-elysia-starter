# bun-elysia-starter

A GitHub template for TypeScript web backends. It gives a new project a working, tested API on day one, with every optional part built so it can be removed by following a written recipe.

## What is inside

| Area                                                     | Choice                                                          |
| -------------------------------------------------------- | --------------------------------------------------------------- |
| Runtime, package manager, tests, formatter, type checker | Bun 1.4                                                         |
| Language                                                 | TypeScript 7, strict                                            |
| HTTP                                                     | Elysia 2                                                        |
| Validation                                               | Zod                                                             |
| Database                                                 | Drizzle on PostgreSQL or SQLite, through Bun's built-in drivers |
| Auth                                                     | better-auth, cookie sessions                                    |
| Logging                                                  | pino, JSON, with a request ID on every line                     |
| Lint                                                     | oxlint with type-aware rules                                    |
| Delivery                                                 | Docker image, GitHub Actions, Dependabot                        |

Already wired and tested: validated configuration, one error format, request IDs, graceful shutdown, health and readiness endpoints, rate limiting, security headers, OpenAPI documentation, and an example Todo API where each todo belongs to a user.

## Quick start

```sh
bun install
cp .env.example .env
bun run db:migrate
bun run dev
bun run verify
```

The API is at `http://localhost:3000` and its documentation at `http://localhost:3000/openapi`.

## Start a project from it

1. Create a repository with **Use this template**.
2. Follow [the template guide](docs/template-guide.md): name it, choose the database, remove what you do not need.

## Documentation

| Read                                         | For                                                                            |
| -------------------------------------------- | ------------------------------------------------------------------------------ |
| [Template guide](docs/template-guide.md)     | Turning the template into your project; recipes for removing and adding pieces |
| [Feature manifest](docs/feature-manifest.md) | What each piece owns                                                           |
| [Architecture](docs/architecture.md)         | How the code is organized and how a request flows                              |
| [API conventions](docs/api-conventions.md)   | Status codes, error format, pagination                                         |
| [Runbook](docs/runbook.md)                   | Running, deploying, debugging                                                  |
| [Libraries](docs/libraries.md)               | Exact versions and what was verified                                           |
| [Decision records](docs/adr/)                | Why the non-obvious choices were made                                          |
| [Agent instructions](AGENTS.md)              | Rules for coding agents working in the repository                              |

## Status

Complete as a first version. Three follow-ups wait on other projects and are tracked in the backlog: Elysia 2 is pinned to a release candidate until 2.0.0 stable, lint moves to `bun lint` when it reaches a stable Bun, and OpenTelemetry returns when its plugin depends on a patched SDK.

## License

MIT. Third-party agent skills under `.agents/` keep their own licenses, listed in [`.agents/THIRD-PARTY-NOTICES.md`](.agents/THIRD-PARTY-NOTICES.md).
