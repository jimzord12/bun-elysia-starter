---
id: TASK-31
title: Run the removal drill
status: Done
assignee: []
created_date: '2026-11-30T19:17:32Z'
updated_date: '2026-11-30T20:29:53Z'
labels: []
milestone: m-7
dependencies:
  - TASK-30
  - TASK-28
type: feature
ordinal: 31000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Follow each recipe on a scratch branch for every feature and each dialect.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 verify passes after each removal without improvising
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Followed each removal recipe on scratch copies outside the repository: the three small features one after another, the example module then auth, keep SQLite, keep PostgreSQL, and the backlog with the skills. lint, type check, tests and knip passed after every step. The drill found and fixed real coupling: an OpenAPI path imported by the app for the security headers, feature tests that used another feature's routes, a migrate call that failed with no migrations, and shared helpers knip flagged once their only user was gone. The drill was run by hand and is not a CI job.
<!-- SECTION:FINAL_SUMMARY:END -->
