---
id: TASK-7
title: Add minimal CI
status: To Do
assignee: []
created_date: '2026-11-30T19:17:28Z'
updated_date: '2026-11-30T19:19:43Z'
labels: []
milestone: m-1
dependencies:
  - TASK-5
type: feature
ordinal: 7000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
GitHub Actions workflow that installs with a frozen lockfile and runs verify on the pinned Bun version.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 CI is green on main
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
