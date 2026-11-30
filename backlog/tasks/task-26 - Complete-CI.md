---
id: TASK-26
title: Complete CI
status: Done
assignee: []
created_date: '2026-11-30T19:17:31Z'
updated_date: '2026-11-30T20:07:51Z'
labels: []
milestone: m-6
dependencies:
  - TASK-25
type: feature
ordinal: 26000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Dialect matrix, knip, gitleaks, dependency audit, image build. Mark template-only jobs.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 All jobs are green on main
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
CI now has five jobs: verify on SQLite, verify on PostgreSQL started through compose.yaml, the container job, a gitleaks secret scan and a dependency audit that fails on high or critical advisories. knip runs in the verify jobs. Template-only parts are marked with comments. All five passed on main.
<!-- SECTION:FINAL_SUMMARY:END -->
