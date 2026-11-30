---
status: accepted
---

# Migrations run as an explicit step, not when the server starts

`bun run db:migrate` applies pending migrations through Drizzle's programmatic migrators for Bun's drivers. The server does not migrate on startup: with more than one instance, concurrent startup migrations race, and a failed migration should stop a deploy before new code takes traffic. drizzle-kit is used only to generate migration files, which needs no database connection.
