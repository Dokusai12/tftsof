import { z } from "zod";

import { commandAckSchema, type CommandAck } from "./commands.js";
import { gameEventSchema, type GameEvent } from "./events.js";
import { matchIdSchema, playerIdSchema, type PlayerId } from "./ids.js";
import { playerMatchViewSchema, type PlayerMatchView } from "./player-view.js";

export const ROOM_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" as const;
export const ROOM_CODE_LENGTH = 6;
export const ROOM_SEAT_COUNT = 8;
export const ROOM_MIN_HUMANS = 1;
export const ROOM_MAX_HUMANS = 8;

export const roomCodeSchema = z
  .string()
  .length(ROOM_CODE_LENGTH)
  .regex(new RegExp(`^[${ROOM_CODE_ALPHABET}]+$`));
export type RoomCode = z.infer<typeof roomCodeSchema>;

export const displayNameSchema = z.string().trim().min(1).max(64);
export type DisplayName = z.infer<typeof displayNameSchema>;

export const ROOM_SEAT_KINDS = ["human", "ai", "empty"] as const;
export type RoomSeatKind = (typeof ROOM_SEAT_KINDS)[number];
export const roomSeatKindSchema = z.enum(ROOM_SEAT_KINDS);

export interface RoomSeatSnapshot {
  readonly seatIndex: number;
  readonly playerId: z.infer<typeof playerIdSchema> | null;
  readonly displayName: string | null;
  readonly kind: RoomSeatKind;
  readonly ready: boolean;
  readonly connected: boolean;
}

export const roomSeatSnapshotSchema = z.strictObject({
  seatIndex: z.number().int().nonnegative().max(ROOM_SEAT_COUNT - 1),
  playerId: playerIdSchema.nullable(),
  displayName: z.string().min(1).max(64).nullable(),
  kind: roomSeatKindSchema,
  ready: z.boolean(),
  connected: z.boolean(),
});

export interface RoomLobbySnapshot {
  readonly roomCode: RoomCode;
  readonly hostPlayerId: z.infer<typeof playerIdSchema>;
  readonly started: boolean;
  readonly matchId: z.infer<typeof matchIdSchema> | null;
  readonly humanCount: number;
  readonly seats: readonly RoomSeatSnapshot[];
}

export const roomLobbySnapshotSchema = z.strictObject({
  roomCode: roomCodeSchema,
  hostPlayerId: playerIdSchema,
  started: z.boolean(),
  matchId: matchIdSchema.nullable(),
  humanCount: z.number().int().min(0).max(ROOM_MAX_HUMANS),
  seats: z.array(roomSeatSnapshotSchema).length(ROOM_SEAT_COUNT),
});

export const ROOM_ERROR_CODES = [
  "invalid_message",
  "unknown_room",
  "room_full",
  "match_started",
  "not_in_room",
  "not_host",
  "not_ready_to_start",
  "not_owner",
  "match_not_started",
  "duplicate_command",
  "illegal_command",
] as const;
export type RoomErrorCode = (typeof ROOM_ERROR_CODES)[number];
export const roomErrorCodeSchema = z.enum(ROOM_ERROR_CODES);

const requestIdSchema = z.string().min(1).max(128);

export const clientRoomMessageSchema = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("create_room"),
    requestId: requestIdSchema,
    displayName: displayNameSchema,
  }),
  z.strictObject({
    type: z.literal("join_room"),
    requestId: requestIdSchema,
    roomCode: z.string().min(1).max(16),
    displayName: displayNameSchema,
  }),
  z.strictObject({
    type: z.literal("set_lobby_ready"),
    requestId: requestIdSchema,
    ready: z.boolean(),
  }),
  z.strictObject({
    type: z.literal("start_match"),
    requestId: requestIdSchema,
  }),
  z.strictObject({
    type: z.literal("player_command"),
    requestId: requestIdSchema,
    command: z.unknown(),
  }),
  z.strictObject({
    type: z.literal("ping"),
    requestId: requestIdSchema,
  }),
]);

export type ClientRoomMessage = z.infer<typeof clientRoomMessageSchema>;

export const serverRoomMessageSchema = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("room_created"),
    requestId: requestIdSchema,
    playerId: playerIdSchema,
    lobby: roomLobbySnapshotSchema,
  }),
  z.strictObject({
    type: z.literal("room_joined"),
    requestId: requestIdSchema,
    playerId: playerIdSchema,
    lobby: roomLobbySnapshotSchema,
  }),
  z.strictObject({
    type: z.literal("lobby_updated"),
    lobby: roomLobbySnapshotSchema,
  }),
  z.strictObject({
    type: z.literal("match_started"),
    lobby: roomLobbySnapshotSchema,
    view: playerMatchViewSchema,
  }),
  z.strictObject({
    type: z.literal("state_sync"),
    view: playerMatchViewSchema,
    events: z.array(gameEventSchema),
  }),
  z.strictObject({
    type: z.literal("command_ack"),
    requestId: requestIdSchema,
    ack: commandAckSchema,
  }),
  z.strictObject({
    type: z.literal("lobby_ready_ack"),
    requestId: requestIdSchema,
    ready: z.boolean(),
  }),
  z.strictObject({
    type: z.literal("error"),
    requestId: requestIdSchema.nullable(),
    code: roomErrorCodeSchema,
    message: z.string().min(1),
  }),
  z.strictObject({
    type: z.literal("pong"),
    requestId: requestIdSchema,
  }),
]);

export type ServerRoomMessage =
  | {
      readonly type: "room_created";
      readonly requestId: string;
      readonly playerId: PlayerId;
      readonly lobby: RoomLobbySnapshot;
    }
  | {
      readonly type: "room_joined";
      readonly requestId: string;
      readonly playerId: PlayerId;
      readonly lobby: RoomLobbySnapshot;
    }
  | {
      readonly type: "lobby_updated";
      readonly lobby: RoomLobbySnapshot;
    }
  | {
      readonly type: "match_started";
      readonly lobby: RoomLobbySnapshot;
      readonly view: PlayerMatchView;
    }
  | {
      readonly type: "state_sync";
      readonly view: PlayerMatchView;
      readonly events: readonly GameEvent[];
    }
  | {
      readonly type: "command_ack";
      readonly requestId: string;
      readonly ack: CommandAck;
    }
  | {
      readonly type: "lobby_ready_ack";
      readonly requestId: string;
      readonly ready: boolean;
    }
  | {
      readonly type: "error";
      readonly requestId: string | null;
      readonly code: RoomErrorCode;
      readonly message: string;
    }
  | {
      readonly type: "pong";
      readonly requestId: string;
    };
