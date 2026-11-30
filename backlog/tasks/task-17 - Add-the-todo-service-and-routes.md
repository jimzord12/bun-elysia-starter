---
id: TASK-17
title: Add the todo service and routes
status: To Do
assignee: []
created_date: '2026-11-30T19:17:29Z'
updated_date: '2026-11-30T19:19:45Z'
labels: []
milestone: m-3
dependencies:
  - TASK-16
type: feature
ordinal: 17000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Five routes under /v1 with Zod DTOs and Result mapping. Pagination per docs/work/todo-pagination. Ownership comes in M4.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Each route has tests for success and for its expected failures
- [ ] #2 Error tags are mapped with an exhaustive switch
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
