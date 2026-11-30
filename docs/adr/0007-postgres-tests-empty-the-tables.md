---
status: accepted
---

# PostgreSQL tests empty the tables instead of rolling back a transaction

The build spec asked for each PostgreSQL test to run in a transaction that is rolled back. Route tests exercise the whole app through its own database handle, so wrapping them in a transaction would mean threading a transaction object through `createApp`. Instead, the test helper truncates every table in the public schema before each test. SQLite tests still get a fresh in-memory database.

## Consequences

- PostgreSQL test files must not run in parallel against the same database. Bun runs test files one after another by default.
- The helper discovers tables from `pg_tables`, so new tables need no change to it.
