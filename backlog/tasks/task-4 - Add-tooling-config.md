---
id: TASK-4
title: Add tooling config
status: Done
assignee: []
created_date: '2026-11-30T19:17:28Z'
updated_date: '2026-11-30T19:23:03Z'
labels: []
milestone: m-1
dependencies: []
type: feature
ordinal: 4000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
package.json, tsconfig.json, bunfig.toml, .oxlintrc.json, knip.json, .editorconfig, .gitignore. Versions from docs/libraries.md.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Dependencies install with a frozen lockfile and the 3-day release-age gate
- [x] #2 tsconfig uses the strict options listed in the build spec section 9
- [x] #3 oxlint runs type-aware rules including no-floating-promises
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added package.json, tsconfig.json, bunfig.toml, .oxlintrc.json, knip.json, .editorconfig, .gitignore and .prettierignore. Dev dependencies installed at the versions in docs/libraries.md with the 3-day release-age gate on and exact pins. oxlint reported and blocked a floating promise in a test file.
<!-- SECTION:FINAL_SUMMARY:END -->
