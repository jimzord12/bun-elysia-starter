---
id: TASK-25
title: Add the Dockerfile
status: In Progress
assignee: []
created_date: '2026-11-30T19:17:31Z'
updated_date: '2026-11-30T19:58:09Z'
labels: []
milestone: m-6
dependencies:
  - TASK-22
  - TASK-23
  - TASK-24
type: feature
ordinal: 25000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Multi-stage, non-root, healthcheck. Decide direct run or bundled build and record it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The container answers /health and exits cleanly on SIGTERM
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
