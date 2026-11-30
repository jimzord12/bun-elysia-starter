---
id: TASK-10
title: Add the logger and request context
status: Done
assignee: []
created_date: '2026-11-30T19:17:28Z'
updated_date: '2026-11-30T19:30:53Z'
labels: []
milestone: m-2
dependencies:
  - TASK-9
type: feature
ordinal: 10000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
src/lib/logger.ts and request-context.ts.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each request gets an ID, reused from x-request-id when well formed
- [x] #2 The ID appears in every log line for the request and in the response header
- [x] #3 Secrets are redacted
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
src/lib/logger.ts is the only file importing pino, enforced by a lint rule. src/lib/request-context.ts gives each request an ID (reused from x-request-id when well formed) and a child logger. Tests check the ID in the response header and in the request log line. Redaction paths cover passwords, tokens, secrets, authorization and cookie headers.
<!-- SECTION:FINAL_SUMMARY:END -->
