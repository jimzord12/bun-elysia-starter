---
id: TASK-12
title: Add createApp and the server entry point
status: To Do
assignee: []
created_date: '2026-11-30T19:17:29Z'
updated_date: '2026-11-30T19:19:44Z'
labels: []
milestone: m-2
dependencies:
  - TASK-10
  - TASK-11
type: feature
ordinal: 12000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
src/app.ts and src/index.ts with CORS allowlist, body limit and graceful shutdown.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Tests build the app without binding a port
- [ ] #2 SIGTERM finishes in-flight requests, closes resources and exits 0
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
