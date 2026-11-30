---
id: TASK-23
title: Add the rate-limit feature
status: Done
assignee: []
created_date: '2026-11-30T19:17:30Z'
updated_date: '2026-11-30T19:57:11Z'
labels: []
milestone: m-5
dependencies:
  - TASK-21
type: feature
ordinal: 23000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Choose a maintained Elysia 2 plugin or write a small in-memory limiter. Record the choice in an ADR.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Exceeding the limit returns the standard error shape
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
src/features/rate-limit is a fixed-window per-client limiter in the request hook, returning 429 problem details with Retry-After and RateLimit headers. elysia-rate-limit was tried and rejected because it never saw requests the auth guard had rejected (ADR 0010). Tests cover the limit, exemption of health checks, window reset with a fake clock, and X-Forwarded-For with and without a trusted proxy.
<!-- SECTION:FINAL_SUMMARY:END -->
