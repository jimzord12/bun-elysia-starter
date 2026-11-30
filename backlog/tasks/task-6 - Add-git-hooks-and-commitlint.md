---
id: TASK-6
title: Add git hooks and commitlint
status: Done
assignee: []
created_date: '2026-11-30T19:17:28Z'
updated_date: '2026-11-30T19:23:04Z'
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
- [x] #1 A badly formatted staged file is fixed or blocked at commit
- [x] #2 A commit message that breaks Conventional Commits is rejected
- [x] #3 A failing verify blocks a push
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added husky pre-commit, commit-msg and pre-push hooks. Tested each: a badly formatted staged file was reformatted, a floating promise blocked the commit, a non-conventional message was rejected, and a failing verify blocked the push hook.
<!-- SECTION:FINAL_SUMMARY:END -->
