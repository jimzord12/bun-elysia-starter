---
status: accepted
---

# What changed from the earlier template design

This repository replaces `bun-ts-project-template`. Its Todo reference API, account rules, single migration history, safety checkpoints, git rules, work organization, glossary and skills are carried over.

Three decisions changed:

- **Expected failures** use a ten-line custom `Result` type instead of neverthrow. The template needs only `ok`, `err` and narrowing with `if (!res.ok)`, and neverthrow's maintenance status was unclear.
- **Persistence** ships both PostgreSQL and SQLite behind one repo interface, with one chosen at project init, instead of SQLite only.
- **Scope** is the code starter first. The workflow milestones (Backlog.md conventions, closed-loop review, task dispatcher, self-healing) are postponed until the starter is complete.
