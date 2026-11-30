---
id: TASK-28
title: Write architecture, API conventions, runbook and README
status: Done
assignee: []
created_date: '2026-11-30T19:17:31Z'
updated_date: '2026-11-30T20:29:52Z'
labels: []
milestone: m-7
dependencies:
  - TASK-27
type: maintenance
ordinal: 28000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
One home per fact.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A request is traced from HTTP to database and back using the todos module
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Wrote docs/architecture.md (pieces, dependency rules, one PATCH request traced from the request hooks to the SQL and back), docs/api-conventions.md, docs/runbook.md and the finished README. Each fact has one home; the README links out.
<!-- SECTION:FINAL_SUMMARY:END -->
