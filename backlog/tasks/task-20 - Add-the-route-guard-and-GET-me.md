---
id: TASK-20
title: Add the route guard and GET /me
status: To Do
assignee: []
created_date: '2026-11-30T19:17:30Z'
updated_date: '2026-11-30T19:19:45Z'
labels: []
milestone: m-4
dependencies:
  - TASK-19
type: feature
ordinal: 20000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Guard resolves the session, returns 401 when required and passes the user ID to handlers.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Protected routes return 401 without a session
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
