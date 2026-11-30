# Backlog

How this repository tracks work with [Backlog.md](https://github.com/MrLesk/Backlog.md).

**Verified with backlog.md 1.57.4 on 2026-11-30.** If the version in `docs/libraries.md` is newer than this line, treat the tool notes as possibly stale and recheck them.

## What to read

| You want to | Read |
| --- | --- |
| Know the rules for milestones, tasks and statuses | [conventions.md](conventions.md) |
| Run the right command for a common action | [recipes.md](recipes.md) |
| Avoid surprises in how the tool behaves | [tool-notes.md](tool-notes.md) |
| See what blocks what | [graph.md](graph.md) (generated) |
| Learn the tool's own workflow | `backlog instructions overview`, then the guide it names |

## The short version

1. Every change that is reviewed as one unit is a **milestone**.
2. A milestone has at least one **task**. A task always belongs to a milestone.
3. Order is expressed as **task dependencies**. Milestone order is derived from them.
4. Change records with the `backlog` command, never by editing the markdown.
5. Run `bun scripts/check-backlog.ts` before you finish. It enforces rules 1 to 3 and keeps the graph current.

## Running the tool

It is not a project dependency. Run the pinned version:

```sh
bunx backlog.md@1.57.4 <command>
```

The examples in these docs write `backlog` for short.
