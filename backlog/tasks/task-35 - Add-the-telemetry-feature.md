---
id: TASK-35
title: Add the telemetry feature
status: Blocked
assignee: []
created_date: '2026-11-30T19:17:32Z'
updated_date: '2026-11-30T19:19:47Z'
labels: []
milestone: m-10
dependencies:
  - TASK-24
type: feature
ordinal: 35000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Blocker: @elysia/opentelemetry depends on an OpenTelemetry SDK with open high-severity advisories.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 bun audit reports no high-severity advisory from the plugin
- [ ] #2 Tracing is inert without an exporter endpoint
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
