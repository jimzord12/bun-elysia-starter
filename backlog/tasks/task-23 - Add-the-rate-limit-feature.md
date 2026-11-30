---
id: TASK-23
title: Add the rate-limit feature
status: Ready
assignee: []
created_date: '2026-11-30T19:17:30Z'
updated_date: '2026-11-30T19:50:52Z'
labels: []
milestone: m-5
dependencies:
  - TASK-21
type: feature
ordinal: 23000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Choose a maintained Elysia 2 plugin or write a small in-memory limiter. Record the choice in an ADR.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Exceeding the limit returns the standard error shape
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
