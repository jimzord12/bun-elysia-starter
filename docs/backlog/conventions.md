# Backlog conventions

**Verified with backlog.md 1.57.4 on 2026-11-30.**

These are this project's rules. The tool permits more than this; `scripts/check-backlog.ts` enforces the parts marked **checked**.

## Milestones

- A milestone is one review unit: the set of changes the maintainer reviews together. That is one pull request, or one series of commits on `main` while direct commits are in use.
- Its description states where the scope comes from and the acceptance for the whole unit, in the form `Accept: ...`.
- It has at least one task. **Checked.**
- Its progress is derived: it is done when all its tasks are done. `backlog milestone list` shows the count.
- Archive a milestone after its work is merged and all its tasks are archived.

## Tasks

- A task is one step inside a milestone. It belongs to exactly one milestone. **Checked.**
- It has a type: `bug`, `feature`, `maintenance` or `spike`. The meanings are in [work organization](../work-organization.md#work-types).
- It has acceptance criteria that can be checked with evidence.
- New tasks receive the project's Definition of Done items from `backlog/config.yml`.

## Dependencies

- A task lists the tasks it waits for. Each must exist. **Checked.**
- No cycles. **Checked** here, and also by `backlog doctor`.
- Milestones cannot depend on milestones in the tool. To make milestone B wait for milestone A, make B's first tasks depend on A's last tasks. The graph derives the milestone order from that.
- A dependency is for work in this backlog. For something outside it, use the `Blocked` status.

## Statuses

| Status | Meaning |
| --- | --- |
| To Do | Agreed work that cannot start yet, or has not been looked at |
| Blocked | Waits on something outside this backlog. The description has a line starting `Blocker:` that says what, and how to check it. **Checked.** |
| Ready | Outcome, scope and verification are clear and every dependency is done. **Checked.** |
| In Progress | Someone is working on it. Every dependency is done. **Checked.** |
| Done | Acceptance criteria and Definition of Done items are checked, with a final summary |

`backlog task list --ready` lists what can be picked up.

## Discoveries

Something found during a task that is outside its scope becomes a draft (`backlog draft create`), not extra work in the current change. Drafts are exempt from the milestone rule. Promoting a draft gives it a milestone, creating one if none fits.

## What we do not use

- `backlog decision`. Decisions are recorded in `docs/adr/`.
- `backlog doc`. Documentation lives in `docs/`.
- Assignees and claims. One agent works at a time. See [work organization](../work-organization.md#pickup) for the rules agreed for later.
- The browser board in automation. It needs a machine with a browser.
