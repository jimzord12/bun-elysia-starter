---
status: accepted
---

# Track work with Backlog.md, enforce our rules with a checker, and build no wrapper

Work is tracked in Backlog.md, run at a pinned version with `bunx` and not installed as a dependency. The project adds three rules the tool allows but does not require: every review unit is a milestone, a milestone has at least one task, and a task always belongs to a milestone. `scripts/check-backlog.ts` enforces them, validates dependencies, and generates the dependency graph.

## Considered options

- **A wrapper command around Backlog.md.** Rejected: agents can bypass it by calling the tool or editing files, so a checker is needed anyway; it would make the tool's own built-in instructions wrong for this repository; and it is one more thing to break on upgrade.
- **Relax the rules to what the tool enforces.** Rejected: the rules are a stricter subset of what the tool permits, not a conflict, and the uniform structure means an agent never has to decide which shape applies.
- **Use a parent task instead of a milestone for the review unit.** Not chosen: a parent task has its own status and dependencies, which a milestone lacks, but the tool's milestone already reports progress and filters lists, and deriving milestone order from task dependencies covers the gap.

## Consequences

- A milestone has no status or dependencies of its own. Both are derived from its tasks, and the graph file shows the result.
- A one-step change needs two records, a milestone and a task.
- Revisit the wrapper only if the checker keeps failing for the same reason. Then add one small command for that case.
