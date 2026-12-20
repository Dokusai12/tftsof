import type { PlayerCommand } from "@cinderwell/protocol";

import {
  INTERNAL_SLICE_BASE_STATS,
  INTERNAL_SLICE_PACK,
  INTERNAL_SLICE_PACK_ID,
} from "../src/content/internal-slice-roster.js";
import { MatchEngine } from "../src/match/engine.js";
import type { CreateMatchRequest } from "../src/match/types.js";

export const TEST_MATCH: CreateMatchRequest = {
  seed: "cinderwell-engine-test",
  contentPackId: INTERNAL_SLICE_PACK_ID,
  matchId: "match-engine-test",
  contentPack: INTERNAL_SLICE_PACK,
  combatStatsByChampionId: INTERNAL_SLICE_BASE_STATS,
};

export const SLICE_CHAMPION_A = "cinderwell-ashling";
export const SLICE_CHAMPION_B = "cinderwell-kiln-guard";

export function createTestEngine(overrides: Partial<CreateMatchRequest> = {}): MatchEngine {
  return MatchEngine.create({ ...TEST_MATCH, ...overrides });
}

export function completeDefaultInteractive(engine: MatchEngine): void {
  engine.runUntilBlocked();
  if (engine.getState().phase === "opening_encounter") {
    engine.skipOpeningEncounter();
  }
  if (engine.getState().phase === "shared_draft") {
    engine.skipSharedDraft();
  }
}

export function startIntoPlanning(engine: MatchEngine): void {
  engine.startFromLobby();
  completeDefaultInteractive(engine);
}

export function commandBase(
  engine: MatchEngine,
  playerId: string,
  sequence: number,
  commandId: string,
) {
  return {
    commandId,
    matchId: engine.getState().matchId,
    playerId,
    sequence,
  };
}

export function readyCommand(
  engine: MatchEngine,
  playerId: string,
  sequence: number,
  commandId: string,
): PlayerCommand {
  return {
    ...commandBase(engine, playerId, sequence, commandId),
    type: "ready",
  } as PlayerCommand;
}

export function driveUntil(
  engine: MatchEngine,
  predicate: (engine: MatchEngine) => boolean,
  maxSteps = 400,
): void {
  for (let step = 0; step < maxSteps; step += 1) {
    if (predicate(engine)) {
      return;
    }
    engine.runUntilBlocked();
    if (predicate(engine)) {
      return;
    }
    const phase = engine.getState().phase;
    if (phase === "final_results") {
      return;
    }
    if (phase === "lobby") {
      engine.startFromLobby();
      continue;
    }
    if (phase === "opening_encounter") {
      engine.skipOpeningEncounter();
      continue;
    }
    if (phase === "shared_draft") {
      engine.skipSharedDraft();
      continue;
    }
    if (phase === "planning") {
      engine.endPlanning();
      continue;
    }
    throw new Error(`Test driver stalled in phase '${phase}'.`);
  }
  throw new Error("Test driver exceeded the step budget.");
}

export function playToEnd(engine: MatchEngine): MatchEngine {
  driveUntil(engine, (current) => current.getState().phase === "final_results");
  return engine;
}
