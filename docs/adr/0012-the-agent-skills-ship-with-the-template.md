---
status: accepted
---

# The agent skills ship with the template, and are removable

The fourteen third-party skills under `.agents/` and the project skill under `skills/` stay in the template, so every project created from it starts with them. They are the maintainer's chosen working set, the workflow docs refer to them, and nothing in the code depends on them. A project that does not want them follows "Remove the agent skills" in the template guide.

Not chosen: making them opt-in. That would need an install step that the template has no mechanism for yet, and deleting a folder is simpler than adding one from another repository.

## Consequences

- A generated repository carries about 200 KB of third-party instructions. Their licenses (MIT, both sources) are in `.agents/licenses/`, with the sources listed in `.agents/THIRD-PARTY-NOTICES.md`.
- `.agents/references/accessibility-checklist.md` has no use in a backend. It was left in place so the copied set matches its source.
