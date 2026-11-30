---
id: TASK-14
title: Add both database clients and the dialect switch
status: Ready
assignee: []
created_date: '2026-11-30T19:17:29Z'
updated_date: '2026-11-30T19:30:54Z'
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
- [ ] #1 Tests fail with a clear message when Postgres is selected but unreachable
- [ ] #2 Only repo files import from src/db
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
