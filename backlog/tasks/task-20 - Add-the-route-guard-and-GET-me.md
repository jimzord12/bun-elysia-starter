---
id: TASK-20
title: Add the route guard and GET /me
status: Done
assignee: []
created_date: '2026-11-30T19:17:30Z'
updated_date: '2026-11-30T19:50:51Z'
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
- [x] #1 Protected routes return 401 without a session
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The guard checks the session before validation (ADR 0009) and gives handlers userId and currentUser. GET /v1/me returns the profile. Every protected route returns 401 problem details without a session, including with an invalid body.
<!-- SECTION:FINAL_SUMMARY:END -->
