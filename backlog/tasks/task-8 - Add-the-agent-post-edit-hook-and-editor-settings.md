---
id: TASK-8
title: Add the agent post-edit hook and editor settings
status: Done
assignee: []
created_date: '2026-11-30T19:17:28Z'
updated_date: '2026-11-30T19:23:04Z'
labels: []
milestone: m-1
dependencies:
  - TASK-4
type: feature
ordinal: 8000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
.claude/settings.json hook and .vscode/ recommendations.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Editing a file through the agent runs format and lint on that file
- [x] #2 Check whether the official Bun extension supports format on save and record the answer
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added .claude/settings.json with a PostToolUse hook that runs scripts/agent-post-edit.ts, which formats the edited file and returns lint problems to the agent with exit code 2. Tested with a file containing a floating promise. Format on save: bun fmt --lsp is refused in Bun 1.4.5, so .vscode recommends the run-on-save extension; those settings are untested in an editor and a draft tracks the switch.
<!-- SECTION:FINAL_SUMMARY:END -->
