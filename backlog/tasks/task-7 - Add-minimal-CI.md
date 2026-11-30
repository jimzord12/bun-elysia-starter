---
id: TASK-7
title: Add minimal CI
status: Done
assignee: []
created_date: '2026-11-30T19:17:28Z'
updated_date: '2026-11-30T19:24:20Z'
labels: []
milestone: m-1
dependencies:
  - TASK-5
type: feature
ordinal: 7000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
GitHub Actions workflow that installs with a frozen lockfile and runs verify on the pinned Bun version.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 CI is green on main
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added .github/workflows/ci.yml: checkout, Bun from the packageManager field, frozen install, verify, knip. The first run on main passed: https://github.com/jimzord12/bun-elysia-starter/actions/runs/46494684968
<!-- SECTION:FINAL_SUMMARY:END -->
