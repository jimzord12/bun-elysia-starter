---
status: accepted
---

# Lint with oxlint until `bun lint` ships in a stable Bun

The plan was to lint with Bun's built-in `bun lint`. It exists only in canary builds (checked on `1.4.6-canary.1`); stable Bun 1.4.5 does not have it, and a template should not depend on a canary. Until it reaches a stable release, lint with `oxlint` plus `oxlint-tsgolint` for type-aware rules, configured in `.oxlintrc.json`.

## Considered options

- **Pin a Bun canary.** Rejected: canary builds change daily and are not a base for other projects.
- **ESLint with typescript-eslint.** Not available: typescript-eslint 8.74 requires TypeScript below 6.1, and the template uses TypeScript 7.
- **Biome.** Works, but has its own config format, so moving to `bun lint` later would mean rewriting the rules.
- **oxlint.** Chosen: its type-aware rules run on TypeScript 7, and `bun lint` reads `.oxlintrc.json`, so the later switch changes one script.

## Consequences

- Two extra dev dependencies until the switch.
- On the same test file, oxlint and canary `bun lint` reported the same floating-promise problem at the same position.
- `bun fmt` and `bun check` are in stable 1.4.5 and are used as planned.
