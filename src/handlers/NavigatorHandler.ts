import type {
    LocationInterface,
    MapInterface,
    NavigatorHandlerInterface,
    RoomIdType,
    RoomInterface,
} from "@/interface";
import { logger } from "@/utils/log-utility";
import { nqtrState } from "@/handlers/state";
import { RegisteredLocations, RegisteredMaps, RegisteredRooms } from "@drincs/nqtr/registries";

export default class NavigatorHandler implements NavigatorHandlerInterface {
    get rooms() {
        return RegisteredRooms.values();
    }
    get locations() {
        return RegisteredLocations.values();
    }
    get maps() {
        return RegisteredMaps.values();
    }
    get currentRoomId(): string | undefined {
        return nqtrState.currentRoomId;
    }
    get currentRoom(): RoomInterface | undefined {
        const roomId = this.currentRoomId;
        if (!roomId) {
            logger.error(`The current room has not yet been set`);
            return undefined;
        }
        const room = RegisteredRooms.get(roomId);
        if (!room) {
            logger.error(`Current room ${roomId} not found`);
            return undefined;
        }
        return room;
    }
    set currentRoom(room: RoomInterface | RoomIdType) {
        if (typeof room !== "string") {
            room = room.id;
        }
        const roomRegistrated = RegisteredRooms.get(room);
        if (!roomRegistrated) {
            logger.error(`The room ${room} is not registered, so it can't be set as current room`);
            return;
        }
        const prevRoom = nqtrState.currentRoomId;
        if (prevRoom === room) {
            return;
        }

        nqtrState.lastEvent = {
            type: "editroom",
            prev: prevRoom,
            value: room,
        };
        nqtrState.currentRoomId = room;
    }
    get currentLocation(): LocationInterface | undefined {
        return this.currentRoom?.location;
    }
    get currentMap(): MapInterface | undefined {
        return this.currentRoom?.location.map;
    }
    clearExpiredActivities() {
        RegisteredRooms.values().forEach((room) => {
            room.clearExpiredActivities();
        });
    }
}
