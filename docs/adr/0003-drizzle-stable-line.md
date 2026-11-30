---
status: accepted
---

# Use the Drizzle 0.45 stable line, not the 1.0 release candidate

Drizzle 1.0 was at `1.0.0-rc.6` on 2026-11-30 while `0.45.4` was the stable release. better-auth's Drizzle adapter accepts both (`^0.45.2 || >=1.0.0-rc.1 <2.0.0`). The template already carries one pre-release dependency in Elysia 2, so it stays on stable Drizzle and moves to 1.0 when that is released.
