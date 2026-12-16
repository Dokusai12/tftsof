import { ROOM_SEAT_COUNT } from "@cinderwell/protocol";
import { describe, expect, it } from "vitest";

import { RoomServiceError } from "../src/room-service.js";
import { createTestRooms, seatGuest, seatHost, startReadyMatch } from "./helpers.js";

describe("private room join", () => {
  it("creates a room code and lets a second human join", () => {
    const rooms = createTestRooms();
    const host = seatHost(rooms, "Ash");
    expect(host.created.lobby.roomCode).toHaveLength(6);
    expect(host.created.playerId).toBe("p1");
    expect(host.created.lobby.humanCount).toBe(1);
    expect(host.created.lobby.seats[0]?.displayName).toBe("Ash");

    const guest = seatGuest(rooms, host.created.lobby.roomCode.toLowerCase(), "Kiln");
    expect(guest.joined.playerId).toBe("p2");
    expect(guest.joined.lobby.humanCount).toBe(2);
    expect(guest.joined.lobby.seats[1]?.displayName).toBe("Kiln");
    expect(rooms.getLobby(host.session.sessionId).humanCount).toBe(2);
  });

  it("rejects an unknown room code", () => {
    const rooms = createTestRooms();
    const session = rooms.createSession();
    expect(() => rooms.joinRoom(session.sessionId, "ZZZZZZ", "Nobody")).toThrow(RoomServiceError);
    try {
      rooms.joinRoom(session.sessionId, "ZZZZZZ", "Nobody");
    } catch (error) {
      expect(error).toBeInstanceOf(RoomServiceError);
      expect((error as RoomServiceError).code).toBe("unknown_room");
    }
  });

  it("accepts one to eight humans and fills empty seats with the AI hook", () => {
    const rooms = createTestRooms();
    const host = seatHost(rooms);
    const guests = Array.from({ length: 7 }, (_, index) =>
      seatGuest(rooms, host.created.lobby.roomCode, `Guest ${index + 2}`),
    );
    expect(rooms.getLobby(host.session.sessionId).humanCount).toBe(8);

    const ninth = rooms.createSession();
    expect(() => rooms.joinRoom(ninth.sessionId, host.created.lobby.roomCode, "Ninth")).toThrow(
      /eight humans/,
    );

    const started = startReadyMatch(
      rooms,
      host.session.sessionId,
      guests.map((guest) => guest.session.sessionId),
    );
    expect(started.lobby.started).toBe(true);
    expect(started.lobby.seats).toHaveLength(ROOM_SEAT_COUNT);
    expect(started.lobby.seats.every((seat) => seat.kind === "human")).toBe(true);
    expect(started.views.size).toBe(8);
  });

  it("starts a one-human room and fills seven AI seats", () => {
    const rooms = createTestRooms();
    const host = seatHost(rooms, "Solo");
    const started = startReadyMatch(rooms, host.session.sessionId);
    expect(started.lobby.humanCount).toBe(1);
    expect(started.lobby.seats.filter((seat) => seat.kind === "ai")).toHaveLength(7);
    expect(started.lobby.seats.filter((seat) => seat.kind === "empty")).toHaveLength(0);

    const view = rooms.getView(host.session.sessionId);
    expect(view.opponents).toHaveLength(7);
    expect(view.opponents.every((opponent) => opponent.controller === "ai")).toBe(true);
    expect(view.phase).toBe("lobby");
    expect(view.opponents.every((opponent) => opponent.ready)).toBe(true);
  });

  it("tracks lobby ready state and refuses a start before every human is ready", () => {
    const rooms = createTestRooms();
    const host = seatHost(rooms);
    const guest = seatGuest(rooms, host.created.lobby.roomCode);
    rooms.setLobbyReady(host.session.sessionId, true);
    expect(rooms.getLobby(host.session.sessionId).seats[0]?.ready).toBe(true);
    expect(rooms.getLobby(host.session.sessionId).seats[1]?.ready).toBe(false);
    expect(() => rooms.startMatch(host.session.sessionId)).toThrow(/must be ready/);
    rooms.setLobbyReady(guest.session.sessionId, true);
    const started = rooms.startMatch(host.session.sessionId);
    expect(started.lobby.started).toBe(true);
    expect(() => rooms.joinRoom(rooms.createSession().sessionId, host.created.lobby.roomCode, "Late")).toThrow(
      /already started/,
    );
  });
});
