# Navigation Quest Time Routine (NQTR)

![cover](https://github.com/user-attachments/assets/bf362f78-ea75-4b91-8dcb-4f8e7dbf9e9f)

<p align="center">
  <a href="https://www.npmjs.com/package/@drincs/nqtr" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/v/@drincs/nqtr?label=version" alt="npm version"></a>
  <a href="https://www.npmjs.com/package/@drincs/nqtr" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/dm/@drincs/nqtr" alt="npm downloads per month"></a>
  <a target="_blank" href="https://www.jsdelivr.com/package/npm/@drincs/nqtr" rel="noopener noreferrer nofollow"><img alt="jsDelivr hits (npm)" src="https://img.shields.io/jsdelivr/npm/hm/@drincs/nqtr?logo=jsdeliver"></a>
  <a href="https://www.npmjs.com/package/@drincs/nqtr" rel="noopener noreferrer nofollow"><img alt="NPM License" src="https://img.shields.io/npm/l/@drincs/nqtr"></a>
  <a target="_blank" href="https://discord.gg/E95FZWakzp" rel="noopener noreferrer nofollow"><img alt="Discord" src="https://img.shields.io/discord/1263071210011496501?color=7289da&label=discord"></a>
</p>

**What is NQTR?** NQTR (Navigation Quest Time Routine) is an extension for Pixi’VN that adds advanced systems for navigation, quests, time management, and game state handling. It is fully customizable and extensible, enabling developers to implement complex game mechanics with ease.

## Installation

If you are starting a new Pixi’VN project, it is recommended to use one of the [templates](https://pixi-vn.com/start#project-initialization) that already include NQTR.

To install the NQTR package in an existing JavaScript project, use one of the following commands:

```npm
npm install @drincs/nqtr
```

## Features

NQTR provides the following features (the order is important):

1. [Navigation and map](https://pixi-vn.com/nqtr/navigation)
2. [Time system](https://pixi-vn.com/nqtr/time)
3. [Activity](https://pixi-vn.com/nqtr/activity)
4. [Routine](https://pixi-vn.com/nqtr/routine)
5. [Quest system](https://pixi-vn.com/nqtr/quest)

## Agent Skills

NQTR ships a set of [Agent Skills](https://www.skills.sh/) that teach AI coding assistants how to correctly use each part of the library. When a project uses Pixi’VN with ink, the skills prefer ink (hashtag commands such as `# enter room`, `# wait`, `# start quest`) over TypeScript labels.

**Codex**:

```npm
npx skills@latest add DRincs-Productions/nqtr@latest --skill '*' --agent codex -g -y
```

**Claude Code**:

```npm
npx skills@latest add DRincs-Productions/nqtr@latest --skill '*' --agent claude-code -g -y
```

**Other agents (Universal)**:

```npm
npx skills@latest add DRincs-Productions/nqtr@latest --skill '*' --agent universal -g -y
```

Available skills:

- [nqtr](skills/getting-started/SKILL.md) — the index of the skill set: skill map, installation, registries,
  the Vite plugin, `OnRunProps`, custom classes.
- [nqtr-ink](skills/ink/SKILL.md) — every NQTR hashtag command and quest variable for `.ink` files.
- [nqtr-navigation](skills/navigation/SKILL.md) — rooms, locations, maps and `navigator`.
- [nqtr-time](skills/time/SKILL.md) — `timeTracker`, time slots, `wait`.
- [nqtr-activity](skills/activity/SKILL.md) — player actions linked to rooms.
- [nqtr-routine](skills/routine/SKILL.md) — character commitments (schedules).
- [nqtr-quest](skills/quest/SKILL.md) — quests, stages and state queries.
- [nqtr-testing](skills/testing/SKILL.md) — play-testing a running game through the `window.nqtr` testing bridge.
- [nqtr-migration](skills/migration/SKILL.md) — breaking changes between versions, with before/after code.
