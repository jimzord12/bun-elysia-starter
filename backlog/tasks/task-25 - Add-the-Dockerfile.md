---
id: TASK-25
title: Add the Dockerfile
status: Done
assignee: []
created_date: '2026-11-30T19:17:31Z'
updated_date: '2026-11-30T20:07:51Z'
labels: []
milestone: m-6
dependencies:
  - TASK-22
  - TASK-23
  - TASK-24
type: feature
ordinal: 25000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Multi-stage, non-root, healthcheck. Decide direct run or bundled build and record it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The container answers /health and exits cleanly on SIGTERM
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Multi-stage Dockerfile on oven/bun:1.4.5-slim, production dependencies only, non-root user, healthcheck against /health, and an allowlist .dockerignore. It runs the source directly (ADR 0011). CI run 46501432194 built it, applied migrations, waited for healthy, created a user and a todo over HTTP, confirmed a non-root user and exit code 0 on SIGTERM.
<!-- SECTION:FINAL_SUMMARY:END -->
