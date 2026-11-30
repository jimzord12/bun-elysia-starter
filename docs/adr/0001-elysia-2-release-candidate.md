---
status: accepted
---

# Build on Elysia 2 while it is a release candidate

Elysia 2 is a rewrite with a different route signature and a new plugin scope, so starting a template on 1.4 would mean a migration soon after. On 2026-11-30 the newest version was `2.0.0-rc.6` and no stable 2.0.0 existed, so the template pins Elysia 2 packages to exact release-candidate versions and moves to stable when it ships.

## Consequences

- Route arguments are `(path, hook, handler)`. The 1.x order throws at startup.
- Plugins come from `@elysia/*`. The `@elysiajs/*` packages are the 1.x line.
- `typebox`, `exact-mirror` and `openapi-types` are peer dependencies and are installed explicitly.
- Elysia 1.4 is still patched (1.4.32, 2026-11-11), so falling back is possible if a release-candidate bug blocks a milestone.
