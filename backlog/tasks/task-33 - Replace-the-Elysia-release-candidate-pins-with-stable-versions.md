---
id: TASK-33
title: Replace the Elysia release-candidate pins with stable versions
status: Blocked
assignee: []
created_date: '2026-11-30T19:17:32Z'
updated_date: '2026-11-30T19:19:47Z'
labels: []
milestone: m-8
dependencies:
  - TASK-7
type: maintenance
ordinal: 33000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Blocker: Elysia 2.0.0 is not published under the latest tag. Check with npm view elysia dist-tags.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 docs/libraries.md and package.json show stable versions
- [ ] #2 verify passes
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
