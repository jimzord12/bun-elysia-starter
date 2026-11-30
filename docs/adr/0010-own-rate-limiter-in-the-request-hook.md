---
status: accepted
---

# A small in-process rate limiter instead of elysia-rate-limit

`elysia-rate-limit` 5.1.2 supports Elysia 2 and was tried first. It counts requests in the before-handle step, which runs after the transform step where the auth guard rejects anonymous callers (ADR 0009). Requests turned away with 401 therefore never reached the limiter and were not limited at all. The template uses its own fixed-window limiter of about 60 lines, attached in the request hook so it runs before routing, auth and validation.

## Consequences

- Counts live in the memory of one process. With several instances each enforces its own limit, and a restart clears the counts. A project that needs a shared limit replaces the map with a store such as Redis.
- Fixed windows allow a burst of up to twice the limit across a window boundary.
- better-auth also limits its own endpoints in production.
- No dependency was added.
