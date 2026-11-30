---
id: TASK-27
title: Add dependency update automation
status: To Do
assignee: []
created_date: '2026-11-30T19:17:31Z'
updated_date: '2026-11-30T19:19:46Z'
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
- [ ] #1 Update PRs install under the release-age gate
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
