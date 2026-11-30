---
id: TASK-24
title: Add the security-headers feature
status: Done
assignee: []
created_date: '2026-11-30T19:17:30Z'
updated_date: '2026-11-30T19:57:11Z'
labels: []
milestone: m-5
dependencies:
  - TASK-21
type: feature
ordinal: 24000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A few lines, no dependency.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Responses carry the agreed headers
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
src/features/security-headers sets nosniff, frame denial, referrer policy, resource policy and a JSON-only content security policy on every response including errors, with HSTS in production. The documentation page is exempt from the content security policy.
<!-- SECTION:FINAL_SUMMARY:END -->
