# Backlog recipes

**Verified with backlog.md 1.57.4 on 2026-11-30.** Each command form below was run against this repository or a scratch project on that date, or checked against the command's `--help`.

`backlog` stands for `bunx backlog.md@1.57.4`.

## Find work

```sh
backlog task list --ready --plain              # unblocked, dependencies done
backlog task list -m "M1 Skeleton and guardrails" --plain
backlog task view TASK-4 --plain
backlog milestone list --plain                 # progress per milestone
```

## Start a task

```sh
backlog instructions task-execution            # read once per session
backlog task edit TASK-4 -s "In Progress"
```

## Finish a task

```sh
backlog instructions task-finalization         # read once per session
backlog task edit TASK-4 --check-ac 1 --check-ac 2 --check-dod 1
backlog task edit TASK-4 --final-summary "What changed and how it was verified"
backlog task edit TASK-4 -s Done
bun scripts/check-backlog.ts --write           # regenerate the graph
```

Then mark the tasks that waited only on this one as `Ready`.

## Add a milestone with its first task

Both steps, always together. A milestone without a task fails the check.

```sh
backlog milestone add "Short name" -d "Where the scope comes from. Accept: what must be true."
backlog task create "First step" -m "Short name" --type feature \
  -d "What and why" --ac "Checkable outcome" --dep TASK-12
```

## Add a task to an existing milestone

```sh
backlog task create "Title" -m "M2 Core runtime" --type feature \
  -d "What and why" --ac "Checkable outcome" --dep TASK-9,TASK-10
```

## Record an external blocker

```sh
backlog task edit TASK-33 -s Blocked \
  -d "Blocker: Elysia 2.0.0 is not published under the latest tag. Check with npm view elysia dist-tags."
```

`-d` replaces the description, so include the original text.

## Capture a discovery

```sh
backlog draft create "Setup guide skips the migration step" -d "Found during TASK-21. Evidence: ..."
backlog draft promote DRAFT-1                  # becomes a task with a new TASK id
backlog task edit TASK-<new id> -m "Short name" # a promoted draft has no milestone yet
```

## Check the rules

```sh
bun scripts/check-backlog.ts                   # our rules and graph freshness
backlog doctor                                 # duplicate IDs and cycles
```

## Close a milestone

After the work is merged and every task in it is `Done`:

```sh
backlog task archive TASK-1                    # each task
backlog milestone archive "Backlog setup"
bun scripts/check-backlog.ts --write
```
