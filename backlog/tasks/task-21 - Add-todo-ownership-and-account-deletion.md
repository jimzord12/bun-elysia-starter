---
id: TASK-21
title: Add todo ownership and account deletion
status: To Do
assignee: []
created_date: '2026-11-30T19:17:30Z'
updated_date: '2026-11-30T19:19:45Z'
labels: []
milestone: m-4
dependencies:
  - TASK-20
type: feature
ordinal: 21000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Scope todo queries to the signed-in user.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Another user's todo returns 404 and the row is unchanged
- [ ] #2 Deleting an account removes its todos and invalidates its sessions
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
