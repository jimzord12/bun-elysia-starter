---
id: TASK-2
title: Add the backlog check script and dependency graph
status: Done
assignee: []
created_date: '2026-11-30T19:17:27Z'
updated_date: '2026-11-30T19:20:28Z'
labels: []
milestone: m-0
dependencies:
  - TASK-1
type: feature
ordinal: 2000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
scripts/check-backlog.ts and its tests.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Fails on a task without a milestone
- [x] #2 Fails on a milestone without tasks
- [x] #3 Fails on a dependency that does not exist or forms a cycle
- [x] #4 Fails when docs/backlog/graph.md is out of date
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added scripts/check-backlog.ts with 15 tests covering each rule and the graph output. It passes the type checker, oxlint with type-aware rules and the formatter when run in a scratch project. It is wired into verify by TASK-5.
<!-- SECTION:FINAL_SUMMARY:END -->
