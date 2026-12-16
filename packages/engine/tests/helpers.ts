import type { CombatInput, CombatResult } from "@cinderwell/combat";
import type { PlayerCommand } from "@cinderwell/protocol";

import { MatchEngine } from "../src/match/engine.js";
import type { CreateMatchRequest } from "../src/match/types.js";

export const TEST_MATCH: CreateMatchRequest = {
  seed: "cinderwell-engine-test",
  contentPackId: "cinderwell-core-stub",
  matchId: "match-engine-test",
};

export function createTestEngine(overrides: Partial<CreateMatchRequest> = {}): MatchEngine {
  return MatchEngine.create({ ...TEST_MATCH, ...overrides });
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

/**
 * Host-submitted combat fixture for engine handoff tests.
 * This is not combat simulation and must not be treated as a fight outcome model.
 * Lower attacker id wins so matches can terminate without inventing engine combat.
 */
export function hostCombatFixture(input: CombatInput): CombatResult {
  const attackerWins = input.attacker.playerId.localeCompare(input.defender.playerId) <= 0;
  return {
    winner: attackerWins ? "attacker" : "defender",
    durationTicks: 1,
    survivingUnits: attackerWins ? [...input.attacker.units] : [...input.defender.units],
    events: [],
    statistics: { ticks: 1, damageByUnit: {} },
    playerDamage: 40,
    finalStateHash: `fixture-${input.seed}`,
  };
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
    if (phase === "planning") {
      engine.endPlanning();
      continue;
    }
    if (phase === "combat" || phase === "initial_pve") {
      engine.resolvePendingCombats(hostCombatFixture);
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
