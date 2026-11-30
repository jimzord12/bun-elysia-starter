---
id: TASK-29
title: Add the feature manifest and its test
status: Done
assignee: []
created_date: '2026-11-30T19:17:31Z'
updated_date: '2026-11-30T20:29:52Z'
labels: []
milestone: m-7
dependencies:
  - TASK-27
type: feature
ordinal: 29000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
docs/feature-manifest.md and tests/manifest.test.ts.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The test fails on a missing path, package or env variable
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
docs/feature-manifest.md lists ten pieces in a YAML block. tests/manifest.test.ts checks every path, package, env variable, wiring line, table, requirement and recipe heading, 71 assertions in all.
<!-- SECTION:FINAL_SUMMARY:END -->
