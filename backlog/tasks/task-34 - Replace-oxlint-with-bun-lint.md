---
id: TASK-34
title: Replace oxlint with bun lint
status: Blocked
assignee: []
created_date: '2026-11-30T19:17:32Z'
updated_date: '2026-11-30T19:19:47Z'
labels: []
milestone: m-9
dependencies:
  - TASK-7
type: maintenance
ordinal: 34000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Blocker: bun lint is only in canary builds. Check that it exists in a stable Bun release.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The lint script is bun lint and reads the existing .oxlintrc.json
- [ ] #2 oxlint and oxlint-tsgolint are removed
- [ ] #3 ADR 0002 is superseded by a new record
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
