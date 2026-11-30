---
id: TASK-16
title: Add the todo repo with a shared contract test
status: To Do
assignee: []
created_date: '2026-11-30T19:17:29Z'
updated_date: '2026-11-30T19:19:45Z'
labels: []
milestone: m-3
dependencies:
  - TASK-15
type: feature
ordinal: 16000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Repo interface plus Postgres and SQLite implementations.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 One contract test suite runs against both implementations
- [ ] #2 Postgres tests roll back per test; SQLite tests use a fresh in-memory database
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
