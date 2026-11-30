---
id: TASK-14
title: Add both database clients and the dialect switch
status: Done
assignee: []
created_date: '2026-11-30T19:17:29Z'
updated_date: '2026-11-30T19:41:15Z'
labels: []
milestone: m-3
dependencies:
  - TASK-13
type: feature
ordinal: 14000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
src/db/postgres, src/db/sqlite, src/db/index.ts, two drizzle configs, compose.yaml.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Tests fail with a clear message when Postgres is selected but unreachable
- [x] #2 Only repo files import from src/db
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added src/db/postgres and src/db/sqlite clients on Bun's built-in drivers, the DB_DIALECT switch in src/db/index.ts, two drizzle configs and compose.yaml. With DB_DIALECT=postgres and no database, tests stop with a message naming the host and the command to start it. Only repo files and scripts import the schema. compose.yaml could not be run here (no Docker); CI uses an equivalent service.
<!-- SECTION:FINAL_SUMMARY:END -->
