---
status: accepted
---

# The container runs the TypeScript source directly

The image holds `src/` and the production dependencies, and starts with `bun src/index.ts`. A bundled or compiled build was not used: Bun runs TypeScript without a build step, a bundle would need care around pino and better-auth, and migrations are read from files next to the source. The cost is a larger image than a single compiled binary.

CI builds the image, applies migrations, starts it, waits for the healthcheck, signs a user up, creates a todo, checks it runs as a non-root user, and checks it exits with code 0 on SIGTERM.
