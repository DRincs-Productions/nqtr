---
name: nqtr
description: Index and entry point of the NQTR skill set — start here for any task on a project using @drincs/nqtr (Navigation Quest Time Routine), then follow the skill map to the right skill (navigation, time, activity, routine, quest, ink, testing, migration). Explains how to find the rooms, locations, maps, activities, commitments and quests a game already has (generated nqtr.keys.gen.ts, Vite dev server) and how to play and inspect the running game through the window.nqtr and window.pixiVN testing bridges, plus registration rules, the ink-first rule and common pitfalls. Installation, createNqtrHandler, vitePluginNqtr, OnRunProps/nqtr.d.ts and custom classes are in its setup.md file.
---

# NQTR skill index

Official docs: [pixi-vn.com/nqtr](https://pixi-vn.com/nqtr). Machine-readable index of every Pixi'VN doc page: [pixi-vn.com/llms.txt](https://pixi-vn.com/llms.txt). Exact signatures and types: [jsdocs.pixi-vn.com/nqtr](https://jsdocs.pixi-vn.com/nqtr).

NQTR (Navigation Quest Time Routine) is an extension for `@drincs/pixi-vn` that adds navigation (rooms/locations/maps), a time system, activities, routines (character commitments) and quests.

## Assume a project created with `npm create pixi-vn@latest`

Every template already includes NQTR (`npm create pixi-vn@latest add quest-system` adds it to an
existing template): `createNqtrHandler`, `vitePluginNqtr`, `nqtr.d.ts` and the custom classes in
`models/` are in place, and the project usually ships its own `AGENTS.md`/README describing its
folders — **read that first** and don't re-wire what's there. Read **`setup.md`** (in this skill folder)
only to add NQTR to an existing project or change its configuration.

## Rule: prefer ink when Pixi'VN is installed and configured

If the project depends on `@drincs/pixi-vn` **and** is configured for ink (`@drincs/pixi-vn-ink` installed, `.ink` files in use, or the template's *Ink + TypeScript* option), write every story-side interaction with NQTR **in ink** (hashtag commands and quest variables, see [nqtr-ink](../ink/SKILL.md)) instead of TypeScript labels. Typical examples: `# enter room`, `# set time`, `# wait`, `# add activity ... in ...`, `# add routine ... in ...`, `# start quest`, `# continue quest`, and `{questId_started}` conditions.

Use TypeScript only for what ink cannot express: defining/registering rooms, locations, maps, activities, commitments and quests, `timeTracker.initialize`, custom classes, `OnRunProps`. When the project has no ink setup, use the TypeScript API each skill documents. When unsure, check `package.json` and whether `createNqtrHandler`/`nqtrHandler` is already called.

## Skill map: which skill to load

| Task | Skill |
| --- | --- |
| Which ids exist, playing and inspecting the running game, registration, common pitfalls | **nqtr** (this skill) |
| Install NQTR, `createNqtrHandler`, `vitePluginNqtr`, `OnRunProps`, `nqtr.d.ts`, custom classes | [`setup.md`](setup.md) in this skill |
| Any NQTR command or variable from `.ink` files | [nqtr-ink](../ink/SKILL.md) |
| Rooms, locations, maps, `navigator.currentRoom` | [nqtr-navigation](../navigation/SKILL.md) |
| Date/time, time slots, `wait`, weekends | [nqtr-time](../time/SKILL.md) |
| Player actions linked to rooms/locations/maps | [nqtr-activity](../activity/SKILL.md) |
| Characters' schedules (where an NPC is at a given time) | [nqtr-routine](../routine/SKILL.md) |
| Quests, stages, start/continue/fail, quest state queries | [nqtr-quest](../quest/SKILL.md) |
| Drive/inspect NQTR from a browser script or AI agent (`window.nqtr`) | [nqtr-testing](../testing/SKILL.md) |
| Upgrade NQTR to a newer version, fix a breaking-change error | [nqtr-migration](../migration/SKILL.md) |

### Companion skill sets

- Core engine (`Game.init`, narration, canvas, characters, storage, saves, UI, ...): `npx skills@latest add DRincs-Productions/pixi-vn@latest --skill '*' -g -y` — entry point `pixi-vn`.
- Ink language and Pixi'VN hashtag commands (canvas, sound, input, ...): `npx skills@latest add DRincs-Productions/pixi-vn-ink@latest --skill '*' -g -y` — entry point `pixi-vn-ink`.

Install all of them together when working on an ink project.

## Find what the game already has

Before referencing a room, activity, commitment or quest, get the ids that exist instead of grepping
the project for `new RoomBaseModel`/`RegisteredRooms.add`:

1. **The generated id file** — `vitePluginNqtr`'s `typeFilePath` (usually `src/nqtr.keys.gen.ts`, check
   `vite.config.ts`). Regenerated on every dev start and content change, it exports
   `nqtrActivityIds`, `nqtrCommitmentIds`, `nqtrLocationIds`, `nqtrMapIds`, `nqtrQuestIds` and
   `nqtrRoomIds` (plus `*Enum` objects) and narrows `RoomIdType`, `ActivityIdType`, ... so a wrong id is a
   type error. One file read gives you every id; `tsc` tells you if you used a wrong one.
2. **The core Vite dev-server endpoints** — NQTR's plugin has no endpoints of its own, but the core
   `vitePluginPixivn` exposes `GET /__pixi-vn/labels` and `GET /__pixi-vn/characters` (labels an
   activity or quest stage jumps to, characters a commitment refers to), and with ink
   `GET /__pixi-vn-ink/hashtag-commands` lists the registered NQTR hashtag commands with their
   validation — see the core `pixi-vn` and `pixi-vn-ink` skills.
3. **The running game** — `window.nqtr.getRooms()`, `getActivities()`, `getCommitments()`,
   `getQuests()` (next section) return every registered object, active or not.

## Play and inspect the running game: testing bridges

Don't judge an NQTR change from the code alone: play it. In development two bridges are on `window`,
and are meant for browser automation and AI agents (with the Chrome DevTools MCP server if available:
`evaluate_script`, plus `take_screenshot` and `list_console_messages`):

- **`window.nqtr`** — NQTR's own bridge (`testing.enable()` from `@drincs/nqtr`, which templates call
  in development; it isn't enabled automatically by the Vite plugin):

  ```js
  window.nqtr.getCurrentRoom()?.id;         // where the player is
  window.nqtr.getRoutine().map((c) => c.id); // commitments active right now
  await window.nqtr.goToRoom("mc_room");
  await window.nqtr.increaseTime(2);         // or increaseDate(days, hour)
  await window.nqtr.runActivity("order_product");
  await window.nqtr.startQuest("aliceQuest"); // continueQuest(id)
  ```

  Unknown ids reject with an error. Returned objects can contain functions or cycles: read the fields
  you need (`.id`, `.name`, ...) instead of returning whole objects from `evaluate_script`.
- **`window.pixiVN`** — the core `Game.testing` bridge: dialogue and choices of the label an activity or
  quest started (`getState()`, `continue()`, `selectChoice(i)`), storage, errors. See the core
  `pixi-vn-testing` skill.

A typical check: `goToRoom` → `getCurrentRoom()`/`getRoutine()` to see who is there →
`runActivity`/`runCommitment` → drive the resulting narration with `window.pixiVN` → read storage or
`getQuests()` to confirm the effect. Full API and the React template integration:
[nqtr-testing](../testing/SKILL.md).

## Registration is mandatory

Every entity must be added to its registry or it is not saved/found in the game:

| Entity | Class | Registry |
| --- | --- | --- |
| Room | `RoomBaseModel` | `RegisteredRooms.add(...)` |
| Location | `LocationBaseModel` | `RegisteredLocations.add(...)` |
| Map | `MapBaseModel` | `RegisteredMaps.add(...)` |
| Activity | `ActivityBaseModel` | `RegisteredActivities.add(...)` |
| Commitment | `CommitmentBaseModel` | `RegisteredCommitments.add(...)` |
| Quest | `QuestBaseModel` (+ `StageBaseModel`) | `RegisteredQuests.add(...)` |

Each registry also has `get(id)` and `values()`. Ids are plain strings; ink refers to entities by id, so keep ids stable and ink-friendly (`mc_room`, `aliceQuest`).

## Common pitfalls

- Forgetting `Registered*.add(...)`: the entity is neither saved nor reachable from ink.
- Referencing an id in ink that is not registered: the handler logs a warning (`Room x not found`) and does nothing; with the id lists/Vite plugin it fails validation instead.
- Initialization-time links (`activities: [...]`, `routine: [...]` in the constructor) are not saved, runtime links (`addActivity`/`addCommitment`) are. See [nqtr-activity](../activity/SKILL.md) and [nqtr-routine](../routine/SKILL.md).

## Related

- `setup.md` (in this skill folder) — installation, ink handler, Vite plugin, `OnRunProps`, custom classes.
- [nqtr-testing](../testing/SKILL.md) — the full `window.nqtr` testing bridge.
- The core `pixi-vn` skill set (entry point `pixi-vn`) — `Game.testing` (`window.pixiVN`) and the core Vite endpoints.
