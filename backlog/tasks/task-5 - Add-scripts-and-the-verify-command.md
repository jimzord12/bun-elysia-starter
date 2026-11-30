---
id: TASK-5
title: Add scripts and the verify command
status: To Do
assignee: []
created_date: '2026-11-30T19:17:28Z'
updated_date: '2026-11-30T19:19:43Z'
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
- [ ] #1 bun run verify runs lint, format check, type check, backlog check and tests, failing fast
- [ ] #2 Hooks and CI call verify instead of repeating its steps
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
