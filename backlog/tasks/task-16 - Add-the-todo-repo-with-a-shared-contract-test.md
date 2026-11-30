---
id: TASK-16
title: Add the todo repo with a shared contract test
status: Done
assignee: []
created_date: '2026-11-30T19:17:29Z'
updated_date: '2026-11-30T19:41:16Z'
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
- [x] #1 One contract test suite runs against both implementations
- [x] #2 Postgres tests roll back per test; SQLite tests use a fresh in-memory database
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
TodosRepo interface with SQLite and PostgreSQL implementations and one shared contract suite of seven tests. It passes on in-memory SQLite and on PostgreSQL 16. PostgreSQL isolation empties the tables per test instead of rolling back (ADR 0007).
<!-- SECTION:FINAL_SUMMARY:END -->
