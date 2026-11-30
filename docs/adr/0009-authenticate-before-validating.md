---
status: accepted
---

# The auth guard checks the session before the request is validated

Elysia 2 runs `derive` after body and params validation, so a guard written as a `derive` answered an anonymous request that had a bad body with 422 and the route's schema details instead of 401. The guard therefore checks the session in the transform step, which runs first, and throws `UnauthenticatedError`; the global error handler turns that into the 401 problem response.

## Consequences

- This is the one place an expected outcome is signalled by throwing rather than by a `Result`. A transform hook cannot end the request any other way.
- `UnauthenticatedError` lives in `src/lib/errors.ts`, not in the auth feature, so removing the feature does not break the error handler.
