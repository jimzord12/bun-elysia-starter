---
id: TASK-9
title: Add validated env config
status: Done
assignee: []
created_date: '2026-11-30T19:17:28Z'
updated_date: '2026-11-30T19:30:53Z'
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
- [x] #1 Invalid config stops startup and lists every problem
- [x] #2 A test fails when .env.example and the schema differ
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
src/config/env.ts validates the environment once with Zod and is the only file that reads it, enforced by a lint rule. Tests: defaults, coercion, three simultaneous problems reported together, and .env.example compared with the schema keys. The spawned-server test shows startup exits 1 naming each bad variable.
<!-- SECTION:FINAL_SUMMARY:END -->
