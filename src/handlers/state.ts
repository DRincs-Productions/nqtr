import type { ActiveScheduling } from "@/interface";
import type LastEventType from "@/types/LastEventType";
import type TimeDataType from "@/types/TimeDataType";
import { createExportableElement } from "@drincs/pixi-vn";

/**
 * A commitment added during the game session (see `routine.add`).
 */
export interface StoredCommitment extends ActiveScheduling {
    id: string;
    roomId: string;
}

/**
 * The NQTR game state: everything NQTR keeps outside the stored classes (rooms, activities, quests…).
 * It is saved, restored with the save, rewound when the player goes back and reset by `Game.clear`.
 */
export interface NqtrGameState {
    /**
     * The id of the room where the player currently is.
     */
    currentRoomId?: string;
    /**
     * The current time and date.
     */
    time: TimeDataType;
    /**
     * The last room or time change, used to record automatic commitments in the history.
     */
    lastEvent?: LastEventType;
    /**
     * The commitments added during the game session, by id.
     */
    temporaryCommitments: { [commitmentId: string]: StoredCommitment };
}

function defaultState(): NqtrGameState {
    return { time: {}, temporaryCommitments: {} };
}

let state: NqtrGameState = defaultState();

/**
 * The live NQTR game state. Used internally by the NQTR handlers and classes: to change it, use
 * `navigator`, `timeTracker` and `routine` instead.
 * @internal
 */
export const nqtrState = {
    get currentRoomId(): string | undefined {
        return state.currentRoomId;
    },
    set currentRoomId(value: string | undefined) {
        state.currentRoomId = value;
    },
    get time(): TimeDataType {
        return state.time;
    },
    set time(value: TimeDataType) {
        state.time = value;
    },
    get lastEvent(): LastEventType | undefined {
        return state.lastEvent;
    },
    set lastEvent(value: LastEventType | undefined) {
        state.lastEvent = value;
    },
    get temporaryCommitments(): { [commitmentId: string]: StoredCommitment } {
        return state.temporaryCommitments;
    },
    set temporaryCommitments(value: { [commitmentId: string]: StoredCommitment }) {
        state.temporaryCommitments = value;
    },
    /**
     * @returns A copy of the current state, safe to put in a save or in a history step.
     */
    export(): NqtrGameState {
        return createExportableElement(state);
    },
    /**
     * Replace the current state with a copy of `data`. Missing data (e.g. a save made before it
     * existed) resets the state.
     */
    restore(data: Partial<NqtrGameState> | undefined) {
        const restored = data ? createExportableElement(data) : {};
        state = { ...defaultState(), ...restored };
    },
    /**
     * Reset the state to the beginning of a new game.
     */
    clear() {
        state = defaultState();
    },
};
