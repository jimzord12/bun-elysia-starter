# Backlog.md tool notes

**Verified with backlog.md 1.57.4 (published 2026-11-22) on 2026-11-30.**

Facts about the tool that are easy to get wrong. Each was observed by running the command, not read from source. Recheck them when the pinned version changes.

## Behaviour

| Fact | How it was verified |
| --- | --- |
| The tool creates a task with no milestone without complaint | `backlog task create "orphan"` succeeded |
| A milestone has only a title, description and optional due date. No status, no dependencies | `backlog milestone add --help`; inspected the file |
| Dependencies are task to task, stored in the task's frontmatter | Created with `--dep`; inspected the file |
| `task list --ready` hides a task whose dependency is not done | Listed with a blocked task present |
| A dependency on an archived task counts as satisfied only if that task is in the final status | `backlog instructions overview` |
| Archived tasks move to `backlog/archive/tasks/`, archived milestones to `backlog/archive/milestones/` | Archived one of each |
| Archived tasks are read-only. Restore before editing | `backlog instructions overview` |
| `definition_of_done` in `config.yml` adds those items to every new task. Existing tasks are not changed | Added the key, created a task |
| Statuses and types are set by editing `backlog/config.yml`. `backlog config set` does not accept those keys | `backlog config set --help` |
| `task edit -d` and `--notes` replace. `--append-notes` and `--comment` add | `backlog task edit --help` |
| `--ac` takes one single-line criterion. Repeat the flag for more | `backlog task create --help` |
| `task`, `draft` and `search` commands accept `--plain` for text and `--json` for scripts | `backlog instructions overview` |
| The tool's instructions say never to edit task, draft, milestone, document or decision files by hand | `backlog instructions overview` |
| `backlog init` requires an integration mode. `--integration-mode none` cannot be combined with `--agent-instructions` | The combination was refused |

## File layout

```
backlog/
  config.yml
  tasks/         task-<n> - <Title>.md
  milestones/    m-<n> - <slug>.md
  drafts/
  archive/       tasks/  milestones/  drafts/
  decisions/     unused here
  docs/          unused here
```

## Config choices in this repository

| Key | Value | Why |
| --- | --- | --- |
| `statuses` | To Do, Blocked, Ready, In Progress, Done | From the work organization design |
| `types` | bug, feature, maintenance, spike | The four work types |
| `auto_commit` | false | Commits are made deliberately, with the code change |
| `filesystem_only` | true | The tool does not run git operations |
| `check_active_branches` | false | One trunk, no long-lived branches |
| `auto_open_browser` | false | Agents run without a browser |

## Built-in guides

The tool prints its own workflow guides, which stay in step with the installed version. Prefer them over anything copied here.

```sh
backlog instructions --list
backlog instructions overview
backlog instructions task-creation
backlog instructions task-execution
backlog instructions task-finalization
```

## Not verified

- The browser board and the MCP integration mode. Neither is used here.
- Behaviour with several checkouts or branches editing the same task.
