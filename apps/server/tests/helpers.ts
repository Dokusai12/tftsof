import { RoomService } from "../src/room-service.js";

export function createTestRooms(): RoomService {
  return new RoomService({
    seedFactory: () => "server-test-seed",
  });
}

export function seatHost(rooms: RoomService, displayName = "Host") {
  const session = rooms.createSession();
  const created = rooms.createRoom(session.sessionId, displayName);
  return { session, created };
}

export function seatGuest(rooms: RoomService, roomCode: string, displayName = "Guest") {
  const session = rooms.createSession();
  const joined = rooms.joinRoom(session.sessionId, roomCode, displayName);
  return { session, joined };
}

export function startReadyMatch(rooms: RoomService, hostSessionId: string, guestSessionIds: readonly string[] = []) {
  rooms.setLobbyReady(hostSessionId, true);
  for (const sessionId of guestSessionIds) {
    rooms.setLobbyReady(sessionId, true);
  }
  return rooms.startMatch(hostSessionId);
}

export function engineReady(
  rooms: RoomService,
  sessionId: string,
  playerId: string,
  sequence: number,
  commandId: string,
) {
  const view = rooms.getView(sessionId);
  return rooms.handleCommand(sessionId, {
    commandId,
    matchId: view.matchId,
    playerId,
    sequence,
    type: "ready",
  });
}

export function advanceHumansToPlanning(
  rooms: RoomService,
  seats: readonly { sessionId: string; playerId: string }[],
): void {
  for (const seat of seats) {
    const ack = engineReady(rooms, seat.sessionId, seat.playerId, 0, `${seat.playerId}-engine-ready`);
    if (!ack.accepted) {
      throw new Error(`Failed to ready ${seat.playerId}: ${ack.ack.reason ?? "unknown"}`);
    }
  }
  const phase = rooms.getView(seats[0]?.sessionId ?? "").phase;
  if (phase !== "planning") {
    throw new Error(`Expected planning after engine ready, received '${phase}'.`);
  }
}
