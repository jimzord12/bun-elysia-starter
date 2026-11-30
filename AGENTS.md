# Agent instructions

A GitHub template for TypeScript web backends on Bun and Elysia 2. Status: milestone 0 done, no application code yet.

## Start here

1. Read [the build spec](docs/build-spec.md). It defines the stack, the tree, the rules and the milestones.
2. Read [the library list](docs/libraries.md) for exact package names and versions. Do not guess versions.
3. Work on one milestone at a time. End each with `bun run verify` passing and a summary, then stop for the maintainer's review.

## Git

- `main` is the trunk. Deliver through short-lived PR branches and squash merge.
- Commit messages follow Conventional Commits.
- Record a decision in `docs/adr/` when a choice is hard to reverse, surprising without context, or a real trade-off.

## Safety checkpoints

- Before deleting or overwriting files, removing directories, or running any command that may discard local work, ask for explicit approval. Give the exact command, the affected paths or refs, and the consequence. Wait for approval of that specific action.
- The same applies to destructive git operations: reset, clean, restore, rebase, amend, force push, branch or tag deletion, changes to remotes, and any other history rewrite.
- Use local or approved non-production targets for routine work. Get explicit approval for each action that uses production credentials or contacts a production host.

## Rules that are easy to get wrong

- Elysia 2 routes are `(path, hook, handler)`. The 1.x order throws at startup.
- Elysia 2 plugins come from the `@elysia/` scope, never `@elysiajs/`.
- Pre-release packages are pinned to exact versions.
- Do not add a dependency that is not in the build spec without an ADR and the maintainer's approval.

## Other references

- [Work organization](docs/work-organization.md) and [glossary](GLOSSARY.md): how reports become tasks. The workflow system built on them is postponed until milestone 7 is done.
- [Definition of done](.agents/references/definition-of-done.md).
- Third-party skills are in `.agents/skills/`, pinned in `skills-lock.json`. The project owns `skills/design-to-prd`.
- [Legacy design docs](docs/legacy/README.md): superseded, kept for history.
