---
id: TASK-4
title: Add tooling config
status: Ready
assignee: []
created_date: '2026-11-30T19:17:28Z'
updated_date: '2026-11-30T19:19:43Z'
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
- [ ] #1 Dependencies install with a frozen lockfile and the 3-day release-age gate
- [ ] #2 tsconfig uses the strict options listed in the build spec section 9
- [ ] #3 oxlint runs type-aware rules including no-floating-promises
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run verify passes
- [ ] #2 Task record is current and docs/backlog/graph.md is regenerated
- [ ] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->
