---
id: TASK-22
title: Add the OpenAPI feature
status: Done
assignee: []
created_date: '2026-11-30T19:17:30Z'
updated_date: '2026-11-30T19:57:10Z'
labels: []
milestone: m-5
dependencies:
  - TASK-21
type: feature
ordinal: 22000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Document and UI generated from Zod DTOs, disabled or protected in production through env.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The document contains request and response schemas for every todo route
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
src/features/openapi serves the document at /openapi/json and a UI at /openapi, generated from the Zod schemas. A test checks request and response schemas for the todo routes, including the declared 401 and 422 problem responses, and that better-auth's endpoints are excluded. Off in production unless OPENAPI_ENABLED=true.
<!-- SECTION:FINAL_SUMMARY:END -->
