---
id: TASK-30
title: Write the template guide
status: Done
assignee: []
created_date: '2026-11-30T19:17:31Z'
updated_date: '2026-11-30T20:29:52Z'
labels: []
milestone: m-7
dependencies:
  - TASK-29
type: maintenance
ordinal: 30000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Init checklist and recipes.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each recipe ends with a verify step
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
docs/template-guide.md has a start-up checklist, six removal recipes and four adding recipes. Every recipe ends by running fmt, verify and knip.
<!-- SECTION:FINAL_SUMMARY:END -->
