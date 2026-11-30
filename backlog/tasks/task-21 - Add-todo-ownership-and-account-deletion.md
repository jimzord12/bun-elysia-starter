---
id: TASK-21
title: Add todo ownership and account deletion
status: Done
assignee: []
created_date: '2026-11-30T19:17:30Z'
updated_date: '2026-11-30T19:50:52Z'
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
- [x] #1 Another user's todo returns 404 and the row is unchanged
- [x] #2 Deleting an account removes its todos and invalidates its sessions
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Every repo method is scoped to an owner. A second user gets 404 on read, update and delete and the row is unchanged, tested at the repo and at the HTTP level on both dialects. Deleting an account needs the password and removes the user's todos and sessions through foreign-key cascades. Pagination tests now include other users' rows.
<!-- SECTION:FINAL_SUMMARY:END -->
