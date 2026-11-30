---
id: TASK-6
title: Add git hooks and commitlint
status: To Do
assignee: []
created_date: '2026-11-30T19:17:28Z'
updated_date: '2026-11-30T19:19:43Z'
labels: []
milestone: m-1
dependencies:
  - TASK-5
type: feature
ordinal: 6000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
husky pre-commit, commit-msg, pre-push.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A badly formatted staged file is fixed or blocked at commit
- [ ] #2 A commit message that breaks Conventional Commits is rejected
- [ ] #3 A failing verify blocks a push
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
