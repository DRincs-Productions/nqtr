export { testing } from "./testing";
export type { NqtrTestingAPI, NqtrTestingActions } from "./testing";
export * from "@drincs/nqtr/handlers";
export {
    RegisteredActivities,
    RegisteredCommitments,
    RegisteredLocations,
    RegisteredMaps,
    RegisteredQuests,
    RegisteredRooms,
} from "@drincs/nqtr/registries";
export * from "./classes";
export * from "./interface";
export * from "./types";

import { type NqtrGameState, nqtrState } from "@drincs/nqtr/handlers";
import * as registries from "@drincs/nqtr/registries";
import { Game, type GameState, type GameStepStateData } from "@drincs/pixi-vn";
import * as classes from "./classes";
import * as handlers from "@drincs/nqtr/handlers";
import * as interfaceNqtr from "./interface";
import * as types from "./types";

import { testing } from "./testing";

declare module "@drincs/pixi-vn" {
    interface GameState {
        /**
         * The NQTR game state (current room, time, temporary commitments...).
         * Missing in saves made before NQTR kept it outside the storage.
         */
        nqtr?: NqtrGameState;
    }
    interface GameStepStateData {
        /**
         * The NQTR game state of the step, rewound when the player goes back.
         * Missing in steps recorded before NQTR kept it outside the storage.
         */
        nqtr?: NqtrGameState;
    }
}

/**
 * Storage keys where NQTR kept its state before it was saved through the game state hooks.
 * Read only to load older saves and their go-back history.
 */
const LEGACY_STORAGE_KEYS = {
    currentRoomId: "___nqtr-current_room_memory___",
    time: "___nqtr-time_manager_data___",
    lastEvent: "___nqtr-last_event_memory___",
    temporaryCommitments: "___nqtr-temporary_commitment___",
} as const;

function legacyNqtrState(state: GameState | GameStepStateData): Partial<NqtrGameState> | undefined {
    const storageData = "storageData" in state ? state.storageData : state.storage;
    const items = storageData?.main;
    if (!items) {
        return undefined;
    }
    const read = <T>(key: string) =>
        // The exported keys are prefixed with the storage name (e.g. "storage:<key>").
        (items.find((item) => item.key === key || item.key.endsWith(`:${key}`))?.value ??
            undefined) as T | undefined;
    const temporaryCommitments = read<NqtrGameState["temporaryCommitments"] | unknown[]>(
        LEGACY_STORAGE_KEYS.temporaryCommitments,
    );
    return {
        currentRoomId: read<string>(LEGACY_STORAGE_KEYS.currentRoomId),
        time: read<NqtrGameState["time"]>(LEGACY_STORAGE_KEYS.time) ?? {},
        lastEvent: read<NqtrGameState["lastEvent"]>(LEGACY_STORAGE_KEYS.lastEvent),
        // The oldest format was an array, no longer supported.
        temporaryCommitments:
            temporaryCommitments && !Array.isArray(temporaryCommitments)
                ? temporaryCommitments
                : {},
    };
}

function exportNqtrState(state: GameState | GameStepStateData) {
    state.nqtr = nqtrState.export();
}
function restoreNqtrState(state: GameState | GameStepStateData) {
    nqtrState.restore(state.nqtr ?? legacyNqtrState(state));
}

// The NQTR state lives outside the Pixi'VN storage: it is saved and loaded with the game, rewound
// when the player goes back and reset when a new game starts.
Game.addOnExportGameState(exportNqtrState);
Game.addOnRestoreGameState(restoreNqtrState);
Game.addOnExportGameStepState(exportNqtrState);
Game.addOnRestoreGameStepState(restoreNqtrState);
Game.addOnClear(() => {
    nqtrState.clear();
});

const nqtr = {
    testing,
    ...classes,
    ...interfaceNqtr,
    ...types,
    handlers,
    registries,
};
export default nqtr;
