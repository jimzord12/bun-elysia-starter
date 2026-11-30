---
id: TASK-18
title: Add the readiness endpoint and seed script
status: Done
assignee: []
created_date: '2026-11-30T19:17:29Z'
updated_date: '2026-11-30T19:41:17Z'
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
- [x] #1 /ready reports failure when the database is unreachable
- [x] #2 Seeding works for the active dialect
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
GET /ready returns 200 when the database answers and 503 problem details when it does not (tested with a failing ping). scripts/seed.ts ran on both dialects and refuses to run in production.
<!-- SECTION:FINAL_SUMMARY:END -->
