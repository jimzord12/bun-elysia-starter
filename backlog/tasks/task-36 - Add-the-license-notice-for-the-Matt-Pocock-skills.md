---
id: TASK-36
title: Add the license notice for the Matt Pocock skills
status: Done
assignee: []
created_date: '2026-11-30T19:17:33Z'
updated_date: '2026-11-30T20:29:53Z'
labels: []
milestone: m-11
dependencies: []
type: maintenance
ordinal: 36000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
grilling, grill-with-docs and domain-modeling were copied without a license file. Source and commit are in skills-lock.json.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The upstream license is checked and its notice is added, or the skills are removed if the license does not allow redistribution
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run verify passes
- [x] #2 Task record is current and docs/backlog/graph.md is regenerated
- [x] #3 Discoveries outside this task's scope are captured as drafts
<!-- DOD:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
mattpocock/skills is MIT licensed (checked in its repository). Added its license and Addy Osmani's under .agents/licenses and a notices file naming each source and what was copied.
<!-- SECTION:FINAL_SUMMARY:END -->
