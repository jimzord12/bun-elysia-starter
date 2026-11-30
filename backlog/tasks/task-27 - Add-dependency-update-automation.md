---
id: TASK-27
title: Add dependency update automation
status: Done
assignee: []
created_date: '2026-11-30T19:17:31Z'
updated_date: '2026-11-30T20:07:51Z'
labels: []
milestone: m-6
dependencies:
  - TASK-26
type: maintenance
ordinal: 27000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Renovate or Dependabot with a cooldown that matches minimumReleaseAge.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Update PRs install under the release-age gate
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Dependabot covers bun, github-actions and docker weekly with a 3-day cooldown that matches minimumReleaseAge, with Elysia and better-auth packages grouped. It opened two pull requests within minutes (actions/checkout 7 and gitleaks-action 3) and CI passed on both.
<!-- SECTION:FINAL_SUMMARY:END -->
