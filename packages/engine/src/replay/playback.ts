import { simulateCombat, type CombatResult } from "@cinderwell/combat";

import { MatchEngine } from "../match/engine.js";
import type { CreateMatchRequest } from "../match/types.js";
import { inspectCombatResult } from "./combat-inspection.js";
import type { CombatInspection, MatchReplay, RecordedCombat } from "./inspection-types.js";
import { replayCommands } from "./replay.js";
import type { ReplayRecord } from "./types.js";

export function replayRecordedCombat(recording: RecordedCombat): CombatResult {
  if (recording.input === null) {
    throw new Error(
      `Combat '${recording.combatId}' has no recorded input, so the fight cannot be replayed independently.`,
    );
  }
  return simulateCombat(recording.input);
}

export function inspectReplayedCombat(recording: RecordedCombat): CombatInspection {
  const result = replayRecordedCombat(recording);
  return inspectCombatResult(recording.combatId, result, recording.seed);
}

function toReplayRecord(replay: MatchReplay): ReplayRecord {
  return {
    seed: replay.seed,
    commands: replay.commands,
    events: replay.events,
    combatResults: replay.combats.map((combat) => ({
      combatId: combat.combatId,
      result: combat.result,
    })),
    actions: replay.actions,
    finalState: replay.finalState,
    save: null,
  };
}

export function replayMatch(
  request: CreateMatchRequest,
  replay: MatchReplay,
): MatchEngine {
  return replayCommands({ ...request, seed: replay.seed }, toReplayRecord(replay));
}
