---
id: TASK-18
title: Add the readiness endpoint and seed script
status: To Do
assignee: []
created_date: '2026-11-30T19:17:29Z'
updated_date: '2026-11-30T19:19:45Z'
labels: []
milestone: m-3
dependencies:
  - TASK-14
type: feature
ordinal: 18000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
GET /ready and scripts/seed.ts.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 /ready reports failure when the database is unreachable
- [ ] #2 Seeding works for the active dialect
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
