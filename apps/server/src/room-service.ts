import { randomBytes } from "node:crypto";

import {
  INTERNAL_SLICE_PACK,
  createMatchEngine,
  type MatchEngine,
} from "@cinderwell/engine";
import {
  ROOM_MAX_HUMANS,
  ROOM_SEAT_COUNT,
  commandAckSchema,
  createPlayerMatchView,
  playerCommandSchema,
  playerIdSchema,
  roomLobbySnapshotSchema,
  type CommandAck,
  type GameEvent,
  type PlayerCommand,
  type PlayerId,
  type PlayerMatchView,
  type RoomCode,
  type RoomLobbySnapshot,
  type RoomSeatSnapshot,
} from "@cinderwell/protocol";

import { defaultAiSeatHook, type AiSeatHook } from "./ai-hook.js";
import { createRoomCode, normalizeRoomCode } from "./codes.js";
import { SERVER_REASONS } from "./reasons.js";
import { eventsForPlayer } from "./view.js";

export interface SeatOccupant {
  playerId: PlayerId;
  displayName: string;
  kind: "human" | "ai";
  ready: boolean;
  connected: boolean;
  sessionId: string | null;
}

interface RoomRecord {
  roomCode: RoomCode;
  hostPlayerId: PlayerId;
  started: boolean;
  matchId: string | null;
  engine: MatchEngine | null;
  seats: Array<SeatOccupant | null>;
  lastEventCount: number;
  nextSequence: Map<string, number>;
  seenCommandIds: Set<string>;
}

export interface SessionRecord {
  sessionId: string;
  roomCode: RoomCode | null;
  playerId: PlayerId | null;
}

export interface RoomServiceOptions {
  readonly aiHook?: AiSeatHook;
  readonly seedFactory?: () => string;
}

export interface SeatResult {
  readonly sessionId: string;
  readonly playerId: PlayerId;
  readonly lobby: RoomLobbySnapshot;
}

export interface CommandHandleResult {
  readonly ack: CommandAck;
  readonly accepted: boolean;
}

export class RoomServiceError extends Error {
  readonly code:
    | "invalid_message"
    | "unknown_room"
    | "room_full"
    | "match_started"
    | "not_in_room"
    | "not_host"
    | "not_ready_to_start"
    | "not_owner"
    | "match_not_started"
    | "duplicate_command"
    | "illegal_command";

  constructor(code: RoomServiceError["code"], message: string) {
    super(message);
    this.name = "RoomServiceError";
    this.code = code;
  }
}

function newId(prefix: string): string {
  return `${prefix}-${randomBytes(8).toString("hex")}`;
}

function playerIdForSeat(seatIndex: number): PlayerId {
  return playerIdSchema.parse(`p${seatIndex + 1}`);
}

export class RoomService {
  private readonly rooms = new Map<string, RoomRecord>();
  private readonly sessions = new Map<string, SessionRecord>();
  private readonly aiHook: AiSeatHook;
  private readonly seedFactory: () => string;

  constructor(options: RoomServiceOptions = {}) {
    this.aiHook = options.aiHook ?? defaultAiSeatHook;
    this.seedFactory = options.seedFactory ?? (() => `room-${randomBytes(8).toString("hex")}`);
  }

  createSession(): SessionRecord {
    const session: SessionRecord = {
      sessionId: newId("session"),
      roomCode: null,
      playerId: null,
    };
    this.sessions.set(session.sessionId, session);
    return session;
  }

  dropSession(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session === undefined) {
      return;
    }
    if (session.roomCode !== null && session.playerId !== null) {
      const room = this.rooms.get(session.roomCode);
      if (room !== undefined) {
        const seat = room.seats.find((entry) => entry?.playerId === session.playerId);
        if (seat !== undefined && seat !== null) {
          seat.connected = false;
          seat.sessionId = null;
        }
      }
    }
    this.sessions.delete(sessionId);
  }

  createRoom(sessionId: string, displayName: string): SeatResult {
    const session = this.requireSession(sessionId);
    this.assertNotSeated(session);
    const roomCode = createRoomCode(new Set(this.rooms.keys()));
    const playerId = playerIdForSeat(0);
    const room: RoomRecord = {
      roomCode,
      hostPlayerId: playerId,
      started: false,
      matchId: null,
      engine: null,
      seats: Array.from({ length: ROOM_SEAT_COUNT }, () => null),
      lastEventCount: 0,
      nextSequence: new Map(),
      seenCommandIds: new Set(),
    };
    room.seats[0] = {
      playerId,
      displayName,
      kind: "human",
      ready: false,
      connected: true,
      sessionId,
    };
    this.rooms.set(roomCode, room);
    session.roomCode = roomCode;
    session.playerId = playerId;
    return { sessionId, playerId, lobby: this.snapshot(room) };
  }

  joinRoom(sessionId: string, roomCodeRaw: string, displayName: string): SeatResult {
    const session = this.requireSession(sessionId);
    this.assertNotSeated(session);
    const roomCode = normalizeRoomCode(roomCodeRaw);
    if (roomCode === null) {
      throw new RoomServiceError("unknown_room", SERVER_REASONS.unknownRoom);
    }
    const room = this.rooms.get(roomCode);
    if (room === undefined) {
      throw new RoomServiceError("unknown_room", SERVER_REASONS.unknownRoom);
    }
    if (room.started) {
      throw new RoomServiceError("match_started", SERVER_REASONS.matchStarted);
    }
    const humanCount = room.seats.filter((seat) => seat?.kind === "human").length;
    if (humanCount >= ROOM_MAX_HUMANS) {
      throw new RoomServiceError("room_full", SERVER_REASONS.roomFull);
    }
    const seatIndex = room.seats.findIndex((seat) => seat === null);
    if (seatIndex < 0) {
      throw new RoomServiceError("room_full", SERVER_REASONS.roomFull);
    }
    const playerId = playerIdForSeat(seatIndex);
    room.seats[seatIndex] = {
      playerId,
      displayName,
      kind: "human",
      ready: false,
      connected: true,
      sessionId,
    };
    session.roomCode = room.roomCode;
    session.playerId = playerId;
    return { sessionId, playerId, lobby: this.snapshot(room) };
  }

  setLobbyReady(sessionId: string, ready: boolean): RoomLobbySnapshot {
    const { room, seat } = this.requireHumanSeat(sessionId);
    if (room.started) {
      throw new RoomServiceError("match_started", SERVER_REASONS.matchStarted);
    }
    seat.ready = ready;
    return this.snapshot(room);
  }

  startMatch(sessionId: string): { lobby: RoomLobbySnapshot; views: Map<string, PlayerMatchView> } {
    const { room, seat } = this.requireHumanSeat(sessionId);
    if (seat.playerId !== room.hostPlayerId) {
      throw new RoomServiceError("not_host", SERVER_REASONS.notHost);
    }
    if (room.started) {
      throw new RoomServiceError("match_started", SERVER_REASONS.matchStarted);
    }
    const humans = room.seats.filter((entry): entry is SeatOccupant => entry?.kind === "human");
    if (humans.length < 1 || humans.some((human) => !human.ready)) {
      throw new RoomServiceError("not_ready_to_start", SERVER_REASONS.notReadyToStart);
    }
    this.fillAiSeats(room);
    const seed = this.seedFactory();
    const matchId = `match-${room.roomCode.toLowerCase()}-${seed.slice(-8)}`;
    const engine = createMatchEngine({
      seed,
      matchId,
      contentPackId: INTERNAL_SLICE_PACK.packId,
      contentPack: INTERNAL_SLICE_PACK,
      players: room.seats.map((occupant) => {
        if (occupant === null) {
          throw new Error("AI fill left an empty seat.");
        }
        return {
          playerId: occupant.playerId,
          displayName: occupant.displayName,
          controller: occupant.kind,
        };
      }),
    });
    room.engine = engine;
    room.started = true;
    room.matchId = matchId;
    room.lastEventCount = engine.getEvents().length;
    for (const occupant of room.seats) {
      if (occupant !== null) {
        room.nextSequence.set(occupant.playerId, 0);
      }
    }
    this.runAiHook(room);
    return { lobby: this.snapshot(room), views: this.viewsForRoom(room) };
  }

  handleCommand(sessionId: string, rawCommand: unknown): CommandHandleResult {
    const { room, seat } = this.requireHumanSeat(sessionId);
    if (!room.started || room.engine === null) {
      throw new RoomServiceError("match_not_started", SERVER_REASONS.matchNotStarted);
    }

    const parsed = playerCommandSchema.safeParse(rawCommand);
    if (!parsed.success) {
      const fallbackId =
        typeof rawCommand === "object" &&
        rawCommand !== null &&
        "commandId" in rawCommand &&
        typeof rawCommand.commandId === "string"
          ? rawCommand.commandId
          : "invalid-command";
      const fallbackSequence =
        typeof rawCommand === "object" &&
        rawCommand !== null &&
        "sequence" in rawCommand &&
        typeof rawCommand.sequence === "number" &&
        Number.isInteger(rawCommand.sequence) &&
        rawCommand.sequence >= 0
          ? rawCommand.sequence
          : 0;
      return {
        accepted: false,
        ack: commandAckSchema.parse({
          commandId: fallbackId,
          sequence: fallbackSequence,
          accepted: false,
          reason: SERVER_REASONS.invalidMessage,
        }),
      };
    }

    const command = parsed.data;
    if (command.playerId !== seat.playerId) {
      return {
        accepted: false,
        ack: {
          commandId: command.commandId,
          sequence: command.sequence,
          accepted: false,
          reason: SERVER_REASONS.notOwner,
        },
      };
    }

    if (room.seenCommandIds.has(command.commandId)) {
      return {
        accepted: false,
        ack: {
          commandId: command.commandId,
          sequence: command.sequence,
          accepted: false,
          reason: SERVER_REASONS.duplicateCommand,
        },
      };
    }

    const ack = room.engine.applyCommand(command);
    room.seenCommandIds.add(command.commandId);
    if (ack.accepted) {
      room.nextSequence.set(seat.playerId, command.sequence + 1);
    }
    this.runAiHook(room);
    return { ack, accepted: ack.accepted };
  }

  getLobby(sessionId: string): RoomLobbySnapshot {
    const { room } = this.requireHumanSeat(sessionId);
    return this.snapshot(room);
  }

  getView(sessionId: string): PlayerMatchView {
    const { room, seat } = this.requireHumanSeat(sessionId);
    if (room.engine === null) {
      throw new RoomServiceError("match_not_started", SERVER_REASONS.matchNotStarted);
    }
    return createPlayerMatchView(room.engine.getState(), seat.playerId);
  }


  collectBroadcast(roomCode: RoomCode): {
    lobby: RoomLobbySnapshot;
    views: Map<string, PlayerMatchView>;
    eventsBySession: Map<string, GameEvent[]>;
  } {
    const room = this.rooms.get(roomCode);
    if (room === undefined) {
      throw new RoomServiceError("unknown_room", SERVER_REASONS.unknownRoom);
    }
    const views = this.viewsForRoom(room);
    const eventsBySession = new Map<string, GameEvent[]>();
    if (room.engine !== null) {
      const fresh = room.engine.getEvents().slice(room.lastEventCount);
      room.lastEventCount = room.engine.getEvents().length;
      for (const seat of room.seats) {
        if (seat?.kind === "human" && seat.sessionId !== null) {
          eventsBySession.set(seat.sessionId, eventsForPlayer(fresh, seat.playerId));
        }
      }
    }
    return { lobby: this.snapshot(room), views, eventsBySession };
  }

  viewsForSessionRoom(sessionId: string): Map<string, PlayerMatchView> {
    const { room } = this.requireHumanSeat(sessionId);
    return this.viewsForRoom(room);
  }

  connectedSessionIds(roomCode: RoomCode): string[] {
    const room = this.rooms.get(roomCode);
    if (room === undefined) {
      return [];
    }
    return room.seats.flatMap((seat) =>
      seat?.kind === "human" && seat.sessionId !== null ? [seat.sessionId] : [],
    );
  }

  getSession(sessionId: string): SessionRecord | undefined {
    return this.sessions.get(sessionId);
  }

  roomCodeForSession(sessionId: string): RoomCode | null {
    return this.sessions.get(sessionId)?.roomCode ?? null;
  }

  /** Test helper: authoritative engine state is never sent to clients. */
  inspectEngineState(roomCode: string) {
    const room = this.rooms.get(roomCode.toUpperCase());
    return room?.engine?.getState() ?? null;
  }

  private fillAiSeats(room: RoomRecord): void {
    const emptySeatIndexes = room.seats.flatMap((seat, index) => (seat === null ? [index] : []));
    const assignments = this.aiHook.fillEmptySeats({
      roomCode: room.roomCode,
      emptySeatIndexes,
    });
    if (assignments.length !== emptySeatIndexes.length) {
      throw new Error("AI hook must fill every empty seat.");
    }
    for (const assignment of assignments) {
      if (!emptySeatIndexes.includes(assignment.seatIndex) || room.seats[assignment.seatIndex] !== null) {
        throw new Error("AI hook assigned a seat that is not empty.");
      }
      room.seats[assignment.seatIndex] = {
        playerId: playerIdSchema.parse(assignment.playerId),
        displayName: assignment.displayName,
        kind: "ai",
        ready: false,
        connected: false,
        sessionId: null,
      };
    }
  }

  private runAiHook(room: RoomRecord): void {
    if (room.engine === null) {
      return;
    }
    let guard = 0;
    while (guard < 32) {
      guard += 1;
      const match = room.engine.getState();
      let issued = false;
      for (const occupant of room.seats) {
        if (occupant === null || occupant.kind !== "ai") {
          continue;
        }
        const nextSequence = room.nextSequence.get(occupant.playerId) ?? 0;
        const commands = this.aiHook.chooseCommands({
          match,
          playerId: occupant.playerId,
          nextSequence,
          seed: match.seed,
        });
        for (const command of commands) {
          this.applyAiCommand(room, occupant.playerId, command);
          issued = true;
        }
      }
      if (!issued) {
        return;
      }
    }
  }

  private applyAiCommand(room: RoomRecord, playerId: PlayerId, command: PlayerCommand): void {
    if (room.engine === null) {
      return;
    }
    if (command.playerId !== playerId) {
      throw new Error("AI hook issued a command for the wrong seat.");
    }
    if (room.seenCommandIds.has(command.commandId)) {
      return;
    }
    const ack = room.engine.applyCommand(command);
    room.seenCommandIds.add(command.commandId);
    if (ack.accepted) {
      room.nextSequence.set(playerId, command.sequence + 1);
    }
  }

  private viewsForRoom(room: RoomRecord): Map<string, PlayerMatchView> {
    const views = new Map<string, PlayerMatchView>();
    if (room.engine === null) {
      return views;
    }
    const match = room.engine.getState();
    for (const seat of room.seats) {
      if (seat?.kind === "human" && seat.sessionId !== null) {
        views.set(seat.sessionId, createPlayerMatchView(match, seat.playerId));
      }
    }
    return views;
  }

  private snapshot(room: RoomRecord): RoomLobbySnapshot {
    const seats: RoomSeatSnapshot[] = room.seats.map((seat, seatIndex) => {
      if (seat === null) {
        return {
          seatIndex,
          playerId: null,
          displayName: null,
          kind: "empty",
          ready: false,
          connected: false,
        };
      }
      return {
        seatIndex,
        playerId: seat.playerId,
        displayName: seat.displayName,
        kind: seat.kind,
        ready: room.started ? Boolean(room.engine?.getState().players[seatIndex]?.ready) : seat.ready,
        connected: seat.connected,
      };
    });
    return roomLobbySnapshotSchema.parse({
      roomCode: room.roomCode,
      hostPlayerId: room.hostPlayerId,
      started: room.started,
      matchId: room.matchId,
      humanCount: seats.filter((seat) => seat.kind === "human").length,
      seats,
    });
  }

  private requireSession(sessionId: string): SessionRecord {
    const session = this.sessions.get(sessionId);
    if (session === undefined) {
      throw new RoomServiceError("not_in_room", SERVER_REASONS.notInRoom);
    }
    return session;
  }

  private requireHumanSeat(sessionId: string): { room: RoomRecord; seat: SeatOccupant; session: SessionRecord } {
    const session = this.requireSession(sessionId);
    if (session.roomCode === null || session.playerId === null) {
      throw new RoomServiceError("not_in_room", SERVER_REASONS.notInRoom);
    }
    const room = this.rooms.get(session.roomCode);
    if (room === undefined) {
      throw new RoomServiceError("unknown_room", SERVER_REASONS.unknownRoom);
    }
    const seat = room.seats.find((entry) => entry?.playerId === session.playerId);
    if (seat === undefined || seat === null || seat.kind !== "human") {
      throw new RoomServiceError("not_in_room", SERVER_REASONS.notInRoom);
    }
    return { room, seat, session };
  }

  private assertNotSeated(session: SessionRecord): void {
    if (session.roomCode !== null) {
      throw new RoomServiceError("invalid_message", SERVER_REASONS.alreadyInRoom);
    }
  }
}
