---
id: TASK-19
title: Add the better-auth feature for both dialects
status: To Do
assignee: []
created_date: '2026-11-30T19:17:30Z'
updated_date: '2026-11-30T19:19:45Z'
labels: []
milestone: m-4
dependencies:
  - TASK-17
  - TASK-18
type: feature
ordinal: 19000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
src/features/auth, wired by one line in app.ts. Auth tables join the single migration history.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Sign up, sign in and sign out work on both dialects
- [ ] #2 better-auth runtime behaviour on Elysia 2 is recorded in docs/libraries.md
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
