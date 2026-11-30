---
id: TASK-32
title: Decide which skills ship with the template
status: Done
assignee: []
created_date: '2026-11-30T19:17:32Z'
updated_date: '2026-11-30T20:29:53Z'
labels: []
milestone: m-7
dependencies:
  - TASK-30
type: spike
ordinal: 32000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The copied third-party skills ship to every generated project today.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A recorded decision on which skills stay, which become opt-in, and why
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Decided to ship the skills and make them removable (ADR 0012), with a recipe in the template guide.
<!-- SECTION:FINAL_SUMMARY:END -->
