# NQTR project setup

Part of the `nqtr` skill — read `SKILL.md` (the index) first. Projects created with
`npm create pixi-vn@latest` already include NQTR wired up as described here (`createNqtrHandler`,
`vitePluginNqtr`, `nqtr.d.ts`, the custom classes in `models/`); read this file only to add NQTR to
an existing project or to change how it's configured.

## Installation

New project: use a template (`npm create pixi-vn@latest`); all templates already include NQTR. Existing project:

```bash
npm install @drincs/nqtr
```

Peer dependencies: `@drincs/pixi-vn`; optional `@drincs/pixi-vn-ink` (ink integration), `vite` (plugin), `zod`.

Package entry points: `@drincs/nqtr` (classes, registries, `navigator`, `timeTracker`, `routine`), `@drincs/nqtr/ink`, `@drincs/nqtr/vite`, plus `@drincs/nqtr/handlers` and `@drincs/nqtr/registries`.

## Ink integration

Register the hashtag commands once at startup, together with the other ink setup:

```ts title="utils/ink-utility.ts"
import { createNqtrHandler } from "@drincs/nqtr/ink";

export function initializeInk() {
    createNqtrHandler(); // nqtrHandler() is the deprecated alias
    // ...
}
```

Options (`NqtrHandlerOptions`): `timeConverter`, `dateConverter`, `wait`, and the id lists `activityIds`, `commitmentIds`, `questIds`, `roomIds` (validate ids in hashtag commands at runtime). Full command list in [nqtr-ink](../ink/SKILL.md).

## Vite plugin: typed ids

`vitePluginNqtr` executes the content modules and writes a file with `as const` id arrays and `declare module "@drincs/nqtr/registries"` augmentations, so `RoomIdType`, `ActivityIdType`, ... become unions of the real ids.

```ts title="vite.config.ts"
import { vitePluginNqtr } from "@drincs/nqtr/vite";
import { vitePluginPixivn } from "@drincs/pixi-vn/vite";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [
        vitePluginPixivn({ content: "./src/content/index.ts" }),
        vitePluginNqtr({ typeFilePath: "./src/nqtr.keys.gen.ts" }),
    ],
});
```

With `vitePluginPixivn` in the same config, NQTR piggy-backs on its content loading. Standalone, pass globs: `activities`, `commitments`, `locations`, `maps`, `quests`, `rooms`. Include the generated file in the TS compilation and pass its arrays to `createNqtrHandler({ roomIds: nqtrRoomIds, ... })` for validated ink commands. The generated file is excluded from HMR; do not edit it by hand.

## `OnRunProps` and `nqtr.d.ts`

Callbacks (`onRun`, `onStart`, `onContinue`, ...) receive an `OnRunProps` object. Override the interface in a `.d.ts` to expose your own helpers (all templates already do):

```ts title="nqtr.d.ts"
import type { StepLabelProps } from "@drincs/pixi-vn";

declare module "@drincs/nqtr" {
    interface OnRunProps extends StepLabelProps {
        navigate: (opts: { to: string }) => Promise<void>;
    }
}
```

Pass the received `props` on to `narration.jump(label, props)` / `quest.start(props)`.

## Custom classes

Templates define `Room`, `Location`, `Map`, `Activity`, `Commitment`, `Quest` in `models/`. The pattern, used by every entity:

1. Extend the `*StoredClass` (`RoomStoredClass`, `LocationStoredClass`, `MapStoredClass`, `ActivityStoredClass`, `CommitmentStoredClass`, `QuestStoredClass`) and implement the matching `*Interface`.
2. Augment the interface in `nqtr.d.ts` (`declare module "@drincs/nqtr" { interface RoomInterface { ... } }`) with the extra properties (`name`, `sprite`, `icon`, `disabled`, `hidden`, ...).
3. Persist mutable properties with `this.getStorageProperty<T>(key)` / `this.setStorageProperty(key, value)` in getters/setters, so they survive save/load.

Use the `*BaseModel` classes directly only for quick prototypes. Per-entity examples are in the matching skill.

## Related

- `SKILL.md` (this skill's index) — finding ids, testing APIs, registration, pitfalls.
- `pixi-vn` (core skill set, its `setup.md` file) — `Game.init` and `vitePluginPixivn`, which `vitePluginNqtr` works alongside.
