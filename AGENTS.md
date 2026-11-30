# Agent instructions

A GitHub template for TypeScript web backends on Bun and Elysia 2. Status: see `backlog milestone list` or [the graph](docs/backlog/graph.md).

## Start here

1. Read [the build spec](docs/build-spec.md). It defines the stack, the tree, the rules and the milestones.
2. Read [the library list](docs/libraries.md) for exact package names and versions. Do not guess versions.
3. Read [the backlog guide](docs/backlog/README.md). Work is tracked with Backlog.md: pick from `backlog task list --ready`, keep the task record current, and run `bun scripts/check-backlog.ts` before finishing.
4. Work on one milestone at a time. End each with `bun run verify` passing and a summary for the maintainer.

## Git

- `main` is the trunk.
- Current mode, set by the maintainer on 2026-11-30: commit directly to `main`, without pull requests and without asking before routine work. The default this replaces is short-lived PR branches with squash merge; return to it when the maintainer says so.
- Commit messages follow Conventional Commits.
- Record a decision in `docs/adr/` when a choice is hard to reverse, surprising without context, or a real trade-off.

## Safety checkpoints

These still apply in direct-commit mode.

- Before deleting or overwriting files, removing directories, or running any command that may discard local work, ask for explicit approval. Give the exact command, the affected paths or refs, and the consequence. Wait for approval of that specific action.
- The same applies to destructive git operations: reset, clean, restore, rebase, amend, force push, branch or tag deletion, changes to remotes, and any other history rewrite.
- Use local or approved non-production targets for routine work. Get explicit approval for each action that uses production credentials or contacts a production host.

## Rules that are easy to get wrong

- Elysia 2 routes are `(path, hook, handler)`. The 1.x order throws at startup.
- Elysia 2 plugins come from the `@elysia/` scope, never `@elysiajs/`.
- Pre-release packages are pinned to exact versions.
- Do not add a dependency that is not in the build spec without an ADR and the maintainer's approval.
- Change backlog records with the `backlog` command, never by editing the markdown. Every task belongs to a milestone, and every milestone has at least one task.

## Other references

- [Work organization](docs/work-organization.md) and [glossary](GLOSSARY.md): how reports become tasks. The workflow system built on them is postponed until milestone 7 is done.
- [Definition of done](.agents/references/definition-of-done.md).
- Third-party skills are in `.agents/skills/`, pinned in `skills-lock.json`. The project owns `skills/design-to-prd`.
- [Legacy design docs](docs/legacy/README.md): superseded, kept for history.
