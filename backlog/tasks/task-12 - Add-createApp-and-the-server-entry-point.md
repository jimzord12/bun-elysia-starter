---
id: TASK-12
title: Add createApp and the server entry point
status: Done
assignee: []
created_date: '2026-11-30T19:17:29Z'
updated_date: '2026-11-30T19:30:54Z'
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
- [x] #1 Tests build the app without binding a port
- [x] #2 SIGTERM finishes in-flight requests, closes resources and exits 0
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
src/app.ts createApp(deps) is the single wiring point and binds no port. src/index.ts starts the server and shuts down through src/lib/shutdown.ts. CORS uses an allowlist from env. A spawned-server test confirms /health answers, a body over the limit gets 413, and SIGTERM exits 0 after logging shutdown complete.
<!-- SECTION:FINAL_SUMMARY:END -->
