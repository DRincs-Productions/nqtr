import { Game, narration, newLabel, stepHistory, storage } from "@drincs/pixi-vn";
import { beforeEach, expect, test } from "vitest";
import { CommitmentBaseModel, navigator, RegisteredCommitments, routine, timeTracker } from "../src";
import { alice, gymRoom, lounge, mcRoom, terrace } from "./setup";

const tempCommitment = new CommitmentBaseModel("game_state_temp_commitment", alice, {
    priority: 100,
});
RegisteredCommitments.add(tempCommitment);

type Snapshot = {
    room: string | undefined;
    time: number;
    date: number;
    temporary: boolean;
};

function snapshot(): Snapshot {
    return {
        room: navigator.currentRoomId,
        time: timeTracker.currentTime,
        date: timeTracker.currentDate,
        temporary: routine.commitmentsIds.includes(tempCommitment.id),
    };
}

const STEP_0: Snapshot = { room: mcRoom.id, time: 8, date: 0, temporary: false };
const STEP_1: Snapshot = { room: lounge.id, time: 10, date: 0, temporary: true };
const STEP_2: Snapshot = { room: terrace.id, time: 9, date: 1, temporary: false };
const STEP_3: Snapshot = { room: gymRoom.id, time: 9, date: 1, temporary: false };

const gameStateLabel = newLabel("nqtr_game_state_label", [
    () => {
        navigator.currentRoom = mcRoom;
        timeTracker.currentTime = 8;
        narration.dialogue = "step 0";
    },
    () => {
        navigator.currentRoom = lounge;
        timeTracker.increaseTime(2);
        routine.add(tempCommitment, terrace.id);
        narration.dialogue = "step 1";
    },
    () => {
        navigator.currentRoom = terrace;
        timeTracker.increaseDate(1, 9);
        routine.remove(tempCommitment);
        narration.dialogue = "step 2";
    },
    () => {
        navigator.currentRoom = gymRoom;
        narration.dialogue = "step 3";
    },
    () => {
        narration.dialogue = "end";
    },
]);

beforeEach(() => {
    Game.clear();
});

test("going back and forward restores room, time and temporary commitments of each step", async () => {
    await narration.call(gameStateLabel, {});
    expect(snapshot()).toEqual(STEP_0);
    await narration.continue({});
    expect(snapshot()).toEqual(STEP_1);
    await narration.continue({});
    expect(snapshot()).toEqual(STEP_2);
    await narration.continue({});
    expect(snapshot()).toEqual(STEP_3);

    await stepHistory.back({});
    expect(narration.dialogue?.text).toBe("step 2");
    expect(snapshot()).toEqual(STEP_2);
    await stepHistory.back({});
    expect(narration.dialogue?.text).toBe("step 1");
    expect(snapshot()).toEqual(STEP_1);
    await stepHistory.back({});
    expect(narration.dialogue?.text).toBe("step 0");
    expect(snapshot()).toEqual(STEP_0);

    // Forward again: the steps run again and produce the same values.
    await narration.continue({});
    expect(snapshot()).toEqual(STEP_1);
    await narration.continue({});
    expect(snapshot()).toEqual(STEP_2);

    // Several steps back at once.
    await narration.continue({});
    expect(snapshot()).toEqual(STEP_3);
    await stepHistory.back({}, { steps: 2 });
    expect(narration.dialogue?.text).toBe("step 1");
    expect(snapshot()).toEqual(STEP_1);
});

test("changes made between two steps are undone when going back to the earlier step", async () => {
    await narration.call(gameStateLabel, {});
    // e.g. the player moves with the navigation UI, without a narration step
    navigator.currentRoom = terrace;
    timeTracker.currentTime = 15;
    await narration.continue({});
    expect(snapshot()).toEqual({ ...STEP_1, time: 17 });
    await stepHistory.back({});
    expect(snapshot()).toEqual(STEP_0);
});

test("the state is saved and loaded, and going back works after loading", async () => {
    await narration.call(gameStateLabel, {});
    await narration.continue({});
    await narration.continue({});
    const save = await Game.exportGameState();
    expect(save.nqtr?.currentRoomId).toBe(terrace.id);
    expect(save.nqtr?.time).toEqual({ currentTime: 9, currentDate: 1 });
    const json = JSON.stringify(save);

    Game.clear();
    expect(snapshot()).toEqual({ room: undefined, time: 0, date: 0, temporary: false });

    await Game.restoreGameState(Game.jsonToGameState(json));
    expect(snapshot()).toEqual(STEP_2);
    await stepHistory.back({});
    expect(snapshot()).toEqual(STEP_1);
    await stepHistory.back({});
    expect(snapshot()).toEqual(STEP_0);
});

test("the saved state is a copy: later changes don't alter it", async () => {
    await narration.call(gameStateLabel, {});
    const save = await Game.exportGameState();
    navigator.currentRoom = gymRoom;
    timeTracker.currentTime = 20;
    routine.add(tempCommitment, gymRoom.id);
    expect(save.nqtr?.currentRoomId).toBe(mcRoom.id);
    expect(save.nqtr?.time).toEqual({ currentTime: 8 });
    expect(save.nqtr?.temporaryCommitments).toEqual({});
});

test("Game.clear resets the state", () => {
    navigator.currentRoom = lounge;
    timeTracker.increaseDate(2, 12);
    routine.add(tempCommitment, lounge.id);
    Game.clear();
    expect(snapshot()).toEqual({ room: undefined, time: 0, date: 0, temporary: false });
});

test("saves made when the state was kept in the storage are still loaded", async () => {
    await narration.call(gameStateLabel, {});
    Game.clear();
    await narration.call(gameStateLabel, {});
    storage.set("___nqtr-current_room_memory___", lounge.id);
    storage.set("___nqtr-time_manager_data___", { currentTime: 14, currentDate: 3 });
    storage.set("___nqtr-temporary_commitment___", {
        [tempCommitment.id]: { id: tempCommitment.id, roomId: terrace.id },
    });
    const save = await Game.exportGameState();
    delete save.nqtr;

    Game.clear();
    await Game.restoreGameState(save);
    expect(snapshot()).toEqual({ room: lounge.id, time: 14, date: 3, temporary: true });
});
