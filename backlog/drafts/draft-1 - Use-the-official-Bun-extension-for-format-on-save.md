---
id: DRAFT-1
title: Use the official Bun extension for format on save
status: Draft
assignee: []
created_date: '2026-11-30T19:23:03Z'
labels: []
dependencies: []
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found during TASK-8. bun fmt --lsp is refused in Bun 1.4.5, so .vscode uses the run-on-save extension. Its settings were written from the extension's documented options and have not been tried in an editor. When bun fmt supports --lsp, switch to the official extension.
<!-- SECTION:DESCRIPTION:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
