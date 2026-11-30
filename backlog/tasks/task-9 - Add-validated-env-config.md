---
id: TASK-9
title: Add validated env config
status: To Do
assignee: []
created_date: '2026-11-30T19:17:28Z'
updated_date: '2026-11-30T19:19:44Z'
labels: []
milestone: m-2
dependencies:
  - TASK-6
  - TASK-7
  - TASK-8
type: feature
ordinal: 9000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
src/config/env.ts parsed once with Zod; .env.example.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Invalid config stops startup and lists every problem
- [ ] #2 A test fails when .env.example and the schema differ
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
