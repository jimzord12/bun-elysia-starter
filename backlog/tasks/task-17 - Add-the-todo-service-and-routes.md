---
id: TASK-17
title: Add the todo service and routes
status: Done
assignee: []
created_date: '2026-11-30T19:17:29Z'
updated_date: '2026-11-30T19:41:17Z'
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
- [x] #1 Each route has tests for success and for its expected failures
- [x] #2 Error tags are mapped with an exhaustive switch
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Service returns Result for not_found and invalid_title. Five routes under /v1/todos declare every error status in their response schema and map errors with an exhaustive switch. Pagination follows docs/work/todo-pagination/SPEC.md: limit 1 to 100 default 25, offset, nextOffset, digits-only values, repeats rejected. Route tests cover each case in that spec except the ownership cases, which arrive in M4.
<!-- SECTION:FINAL_SUMMARY:END -->
