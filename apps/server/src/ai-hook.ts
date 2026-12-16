import type { MatchState, PlayerCommand, PlayerId } from "@cinderwell/protocol";

export interface AiSeatFillRequest {
  readonly roomCode: string;
  readonly emptySeatIndexes: readonly number[];
}

export interface AiSeatAssignment {
  readonly seatIndex: number;
  readonly playerId: string;
  readonly displayName: string;
}

export interface AiCommandRequest {
  readonly match: MatchState;
  readonly playerId: PlayerId;
  readonly nextSequence: number;
  readonly seed: string;
}

/**
 * Hook for AI-filled empty seats.
 *
 * The authoritative server owns seat assignment. Implementations emit the same
 * `PlayerCommand` values humans send. The default hook only auto-readies AI
 * seats so a 1-human room can leave lobby and planning; it does not play.
 */
export interface AiSeatHook {
  fillEmptySeats(request: AiSeatFillRequest): readonly AiSeatAssignment[];
  chooseCommands(request: AiCommandRequest): readonly PlayerCommand[];
}

export const defaultAiSeatHook: AiSeatHook = {
  fillEmptySeats(request) {
    return request.emptySeatIndexes.map((seatIndex) => ({
      seatIndex,
      playerId: `p${seatIndex + 1}`,
      displayName: `Cinder AI ${seatIndex + 1}`,
    }));
  },
  chooseCommands(request) {
    const player = request.match.players.find((entry) => entry.playerId === request.playerId);
    if (player === undefined || player.eliminated || player.controller !== "ai") {
      return [];
    }
    if (request.match.phase !== "lobby" && request.match.phase !== "planning") {
      return [];
    }
    if (player.ready) {
      return [];
    }
    return [
      {
        commandId: `ai-ready-${request.playerId}-${request.match.phase}-${request.match.clock.roundIndex}-${request.nextSequence}` as PlayerCommand["commandId"],
        matchId: request.match.matchId,
        playerId: request.playerId,
        sequence: request.nextSequence,
        type: "ready",
      },
    ];
  },
};
