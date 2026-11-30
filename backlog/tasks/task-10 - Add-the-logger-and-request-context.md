---
id: TASK-10
title: Add the logger and request context
status: To Do
assignee: []
created_date: '2026-11-30T19:17:28Z'
updated_date: '2026-11-30T19:19:44Z'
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
- [ ] #1 Each request gets an ID, reused from x-request-id when well formed
- [ ] #2 The ID appears in every log line for the request and in the response header
- [ ] #3 Secrets are redacted
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
