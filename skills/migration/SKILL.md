---
name: nqtr-migration
description: Use when upgrading an existing @drincs/nqtr project to a newer version, when a runtime/type error matches a known NQTR breaking change (e.g. a Commitment constructor that no longer takes a room, isActive used as a getter), or when old save files stop loading after an NQTR upgrade. Index of every breaking change between versions, with one file of before/after code per version.
---

# NQTR migration guide

Official docs: [pixi-vn.com/faq/migration](https://pixi-vn.com/faq/migration) (its `## nqtr` section).
The core engine (`@drincs/pixi-vn`) and the ink integration have their own guides in the
`pixi-vn-migration` and `pixi-vn-ink-migration` skills.

## When to use this skill

Use this skill whenever a task is "upgrade this project's `@drincs/nqtr` from version X to the
latest", or a developer hits an error that looks like a removed/changed NQTR API.

1. Check the currently installed version first (the `package.json` dependency).
2. In the table below, read **only** the files whose target version is newer than the installed one
   and not newer than the target, from the oldest to the newest — most changes don't apply unless a
   project is crossing that specific boundary.
3. Versions not listed have no breaking changes. Some releases deprecate APIs before a later one
   removes them: prefer the current names documented in the other NQTR skills.

## Breaking changes by version

Each file is in this skill folder and contains the before/after code for that upgrade.

| Upgrading to | What changed | File |
| --- | --- | --- |
| v0.8.0 | Routines are defined in the room (`routine` option, `room.addCommitment`) instead of passing the room to the commitment; `isActive` became a method; temporary commitments in old saves need converting | [`v0.8.0.md`](v0.8.0.md) |
| v1.2.0 | Requires `@drincs/pixi-vn` >= 1.10.0 (and `@drincs/pixi-vn-ink` >= 1.5.0); removed the deprecated `nqtrHandler()`, quest `onNextStage`, `goNext()`, `goNextIfCompleted()`, `forceGoNext()` | [`v1.2.0.md`](v1.2.0.md) |

## Related skills

- **nqtr** — current setup (`setup.md`) and pitfalls.
- **nqtr-routine** — the current routine/commitment API.
- **nqtr-activity** — the current activity API.
