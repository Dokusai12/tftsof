import {
  clientRoomMessageSchema,
  type ClientRoomMessage,
  type ServerRoomMessage,
} from "@cinderwell/protocol";

import { RoomService, RoomServiceError } from "./room-service.js";
import { SERVER_REASONS } from "./reasons.js";

export interface HandlerResult {
  readonly replies: readonly ServerRoomMessage[];
  readonly broadcasts: readonly { sessionId: string; message: ServerRoomMessage }[];
}

function send(message: ServerRoomMessage): ServerRoomMessage {
  return message;
}

function errorMessage(
  requestId: string | null,
  code: RoomServiceError["code"] | "invalid_message",
  message: string,
): ServerRoomMessage {
  return send({ type: "error", requestId, code, message });
}

export function handleClientMessage(
  rooms: RoomService,
  sessionId: string,
  raw: unknown,
): HandlerResult {
  const parsed = clientRoomMessageSchema.safeParse(raw);
  if (!parsed.success) {
    const requestId =
      typeof raw === "object" && raw !== null && "requestId" in raw && typeof raw.requestId === "string"
        ? raw.requestId
        : null;
    return {
      replies: [errorMessage(requestId, "invalid_message", SERVER_REASONS.invalidMessage)],
      broadcasts: [],
    };
  }

  try {
    return dispatch(rooms, sessionId, parsed.data);
  } catch (error) {
    if (error instanceof RoomServiceError) {
      return {
        replies: [errorMessage(parsed.data.requestId, error.code, error.message)],
        broadcasts: [],
      };
    }
    throw error;
  }
}

function dispatch(rooms: RoomService, sessionId: string, message: ClientRoomMessage): HandlerResult {
  switch (message.type) {
    case "create_room": {
      const created = rooms.createRoom(sessionId, message.displayName);
      return {
        replies: [
          send({
            type: "room_created",
            requestId: message.requestId,
            playerId: created.playerId,
            lobby: created.lobby,
          }),
        ],
        broadcasts: [],
      };
    }
    case "join_room": {
      const joined = rooms.joinRoom(sessionId, message.roomCode, message.displayName);
      return {
        replies: [
          send({
            type: "room_joined",
            requestId: message.requestId,
            playerId: joined.playerId,
            lobby: joined.lobby,
          }),
        ],
        broadcasts: lobbyBroadcasts(rooms, sessionId, joined.lobby),
      };
    }
    case "set_lobby_ready": {
      const lobby = rooms.setLobbyReady(sessionId, message.ready);
      return {
        replies: [
          send({
            type: "lobby_ready_ack",
            requestId: message.requestId,
            ready: message.ready,
          }),
        ],
        broadcasts: [
          ...lobbyBroadcasts(rooms, sessionId, lobby),
          {
            sessionId,
            message: send({ type: "lobby_updated", lobby }),
          },
        ],
      };
    }
    case "start_match": {
      rooms.startMatch(sessionId);
      const roomCode = rooms.roomCodeForSession(sessionId);
      if (roomCode === null) {
        throw new RoomServiceError("not_in_room", SERVER_REASONS.notInRoom);
      }
      const payload = rooms.collectBroadcast(roomCode);
      const replies: ServerRoomMessage[] = [];
      const broadcasts: { sessionId: string; message: ServerRoomMessage }[] = [];
      for (const seatedSessionId of rooms.connectedSessionIds(roomCode)) {
        const view = payload.views.get(seatedSessionId);
        if (view === undefined) {
          continue;
        }
        const started = send({
          type: "match_started",
          lobby: payload.lobby,
          view,
        });
        if (seatedSessionId === sessionId) {
          replies.push(started);
        } else {
          broadcasts.push({ sessionId: seatedSessionId, message: started });
        }
      }
      return { replies, broadcasts };
    }
    case "player_command": {
      const result = rooms.handleCommand(sessionId, message.command);
      const roomCode = rooms.roomCodeForSession(sessionId);
      if (roomCode === null) {
        throw new RoomServiceError("not_in_room", SERVER_REASONS.notInRoom);
      }
      const payload = rooms.collectBroadcast(roomCode);
      const broadcasts: { sessionId: string; message: ServerRoomMessage }[] = [];
      for (const seatedSessionId of rooms.connectedSessionIds(roomCode)) {
        const view = payload.views.get(seatedSessionId);
        if (view === undefined) {
          continue;
        }
        const sync = send({
          type: "state_sync",
          view,
          events: payload.eventsBySession.get(seatedSessionId) ?? [],
        });
        broadcasts.push({ sessionId: seatedSessionId, message: sync });
      }
      return {
        replies: [
          send({
            type: "command_ack",
            requestId: message.requestId,
            ack: result.ack,
          }),
        ],
        broadcasts,
      };
    }
    case "ping":
      return {
        replies: [send({ type: "pong", requestId: message.requestId })],
        broadcasts: [],
      };
  }
}

function lobbyBroadcasts(
  rooms: RoomService,
  exceptSessionId: string,
  lobby = rooms.getLobby(exceptSessionId),
): { sessionId: string; message: ServerRoomMessage }[] {
  return rooms.connectedSessionIds(lobby.roomCode).flatMap((sessionId) => {
    if (sessionId === exceptSessionId) {
      return [];
    }
    return [{ sessionId, message: send({ type: "lobby_updated", lobby }) }];
  });
}
