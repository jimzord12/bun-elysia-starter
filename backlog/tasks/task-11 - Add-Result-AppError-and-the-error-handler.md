---
id: TASK-11
title: Add Result, AppError and the error handler
status: Done
assignee: []
created_date: '2026-11-30T19:17:28Z'
updated_date: '2026-11-30T19:30:54Z'
labels: []
milestone: m-2
dependencies:
  - TASK-9
type: feature
ordinal: 11000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
src/lib/result.ts, errors.ts, global onError.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Every error response is RFC 9457 problem details plus requestId
- [x] #2 No stack trace or internal message leaks outside development
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
src/lib/result.ts and src/lib/errors.ts. The global handler returns RFC 9457 problem details with requestId for unknown routes (404), validation (422 with field paths), malformed bodies (400) and unexpected errors (500). A test confirms a thrown message containing a credential does not reach the response and is logged with the request ID.
<!-- SECTION:FINAL_SUMMARY:END -->
