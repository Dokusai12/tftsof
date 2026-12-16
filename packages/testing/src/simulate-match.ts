import {
  INTERNAL_SLICE_PACK,
  INTERNAL_SLICE_PACK_ID,
  assertSimulationRuntime,
  createMatchEngine,
  type MatchEngine,
} from "@cinderwell/engine";
import type { MatchState, PlayerId } from "@cinderwell/protocol";

import {
  createCommandCursor,
  playLegalPlanningTurn,
  readyLivingPlayersInLobby,
} from "./legal-bot.js";

export const HEADLESS_PLAYER_COUNT = 8;
export const HEADLESS_MATCH_STEP_BUDGET = 500;

export interface HeadlessMatchPlacement {
  readonly playerId: PlayerId;
  readonly placement: number;
  readonly health: number;
  readonly eliminated: boolean;
}

export interface HeadlessMatchResult {
  readonly seed: string;
  readonly matchId: string;
  readonly completed: boolean;
  readonly phase: MatchState["phase"];
  readonly roundIndex: number;
  readonly winnerId: PlayerId | null;
  readonly stateHash: string;
  readonly commandCount: number;
  readonly combatCount: number;
  readonly combatHashes: readonly string[];
  readonly placements: readonly HeadlessMatchPlacement[];
  readonly durationMs: number;
  readonly exception: string | null;
}

function placementsFrom(state: MatchState): HeadlessMatchPlacement[] {
  return [...state.players]
    .map((player) => ({
      playerId: player.playerId,
      placement: player.placement ?? HEADLESS_PLAYER_COUNT,
      health: player.health,
      eliminated: player.eliminated,
    }))
    .sort((left, right) => left.placement - right.placement);
}

function snapshotCompleted(
  engine: MatchEngine,
  startedAt: number,
  exception: string | null,
): HeadlessMatchResult {
  const state = engine.getState();
  const replay = engine.getReplay();
  return {
    seed: state.seed,
    matchId: state.matchId,
    completed: state.phase === "final_results" && exception === null,
    phase: state.phase,
    roundIndex: state.clock.roundIndex,
    winnerId: state.winnerId,
    stateHash: engine.hashState(),
    commandCount: replay.commands.length,
    combatCount: replay.combatResults.length,
    combatHashes: replay.combatResults.map((entry) => entry.result.finalStateHash),
    placements: placementsFrom(state),
    durationMs: Date.now() - startedAt,
    exception,
  };
}

function driveMatch(engine: MatchEngine): void {
  const cursor = createCommandCursor(engine.getState().players.map((player) => player.playerId));

  for (let step = 0; step < HEADLESS_MATCH_STEP_BUDGET; step += 1) {
    engine.runUntilBlocked();
    const state = engine.getState();
    if (state.phase === "final_results") {
      return;
    }
    if (state.phase === "lobby") {
      readyLivingPlayersInLobby(engine, cursor);
      continue;
    }
    if (state.phase === "planning") {
      const planningRound = state.clock.roundIndex;
      const living = state.players.filter((player) => !player.eliminated);
      for (const player of living) {
        const current = engine.getState();
        if (current.phase !== "planning" || current.clock.roundIndex !== planningRound) {
          break;
        }
        playLegalPlanningTurn(engine, player.playerId, cursor);
      }
      const after = engine.getState();
      if (after.phase === "final_results") {
        return;
      }
      if (after.phase === "planning" && after.clock.roundIndex === planningRound) {
        throw new Error("Planning remained blocked after every living player was given a legal turn.");
      }
      continue;
    }
    throw new Error(`Headless runner stalled in phase '${state.phase}'.`);
  }
  throw new Error("Headless runner exceeded the match step budget.");
}

export function runHeadlessMatch(options: {
  readonly seed: string;
  readonly matchId?: string;
}): HeadlessMatchResult {
  assertSimulationRuntime();
  if (options.seed.length === 0) {
    throw new Error("Headless match seed must be non-empty.");
  }

  const startedAt = Date.now();
  const matchId = options.matchId ?? `headless-${options.seed}`;
  let engine: MatchEngine | undefined;
  try {
    engine = createMatchEngine({
      seed: options.seed,
      matchId,
      contentPackId: INTERNAL_SLICE_PACK_ID,
      contentPack: INTERNAL_SLICE_PACK,
    });
    if (engine.getState().players.length !== HEADLESS_PLAYER_COUNT) {
      throw new Error(
        `Headless matches require ${HEADLESS_PLAYER_COUNT} players; engine created ${engine.getState().players.length}.`,
      );
    }
    driveMatch(engine);
    return snapshotCompleted(engine, startedAt, null);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (engine !== undefined) {
      return snapshotCompleted(engine, startedAt, message);
    }
    return {
      seed: options.seed,
      matchId,
      completed: false,
      phase: "lobby",
      roundIndex: 0,
      winnerId: null,
      stateHash: "",
      commandCount: 0,
      combatCount: 0,
      combatHashes: [],
      placements: [],
      durationMs: Date.now() - startedAt,
      exception: message,
    };
  }
}

export function matchesAreRepeatable(left: HeadlessMatchResult, right: HeadlessMatchResult): boolean {
  return (
    left.completed &&
    right.completed &&
    left.seed === right.seed &&
    left.stateHash === right.stateHash &&
    left.winnerId === right.winnerId &&
    left.commandCount === right.commandCount &&
    left.combatCount === right.combatCount &&
    left.combatHashes.join("\0") === right.combatHashes.join("\0") &&
    JSON.stringify(left.placements) === JSON.stringify(right.placements)
  );
}
