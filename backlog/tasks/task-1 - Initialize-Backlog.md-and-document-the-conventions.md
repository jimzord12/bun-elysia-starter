---
id: TASK-1
title: Initialize Backlog.md and document the conventions
status: Done
assignee: []
created_date: '2026-11-30T19:17:27Z'
updated_date: '2026-11-30T19:20:28Z'
labels: []
milestone: m-0
dependencies: []
type: maintenance
ordinal: 1000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Config, docs/backlog/ (router, conventions, recipes, tool notes), ADR 0006.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 docs/backlog/README.md routes to the other three files
- [x] #2 Every doc states the Backlog.md version and the date it was verified
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Initialized Backlog.md 1.57.4 with five statuses, four types and project Definition of Done items. Wrote docs/backlog (router, conventions, recipes, tool notes) and ADR 0006. Verified by running each documented command. The verify script does not exist until TASK-5, so that Definition of Done item is left unchecked.
<!-- SECTION:FINAL_SUMMARY:END -->
