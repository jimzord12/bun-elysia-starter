---
id: TASK-5
title: Add scripts and the verify command
status: Done
assignee: []
created_date: '2026-11-30T19:17:28Z'
updated_date: '2026-11-30T19:23:03Z'
labels: []
milestone: m-1
dependencies:
  - TASK-4
type: feature
ordinal: 5000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
dev, start, lint, fmt, fmt:check, check, test, knip, backlog:check, verify.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 bun run verify runs lint, format check, type check, backlog check and tests, failing fast
- [x] #2 Hooks and CI call verify instead of repeating its steps
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added lint, fmt, fmt:check, check, test, knip, backlog, backlog:check, backlog:graph, verify and prepare scripts. verify fails fast: it stopped at the backlog check when the graph was stale. dev and start arrive with the entry point in M2. Hooks and CI call verify.
<!-- SECTION:FINAL_SUMMARY:END -->
