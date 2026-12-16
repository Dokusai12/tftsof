import type { CombatInput, CombatResult } from "@cinderwell/combat";
import { combatInputSchema } from "@cinderwell/combat";

import { cloneJson, hashCanonical } from "../hash.js";
import type { MatchEngine } from "../match/engine.js";
import { inspectCombatResult } from "./combat-inspection.js";
import type { MatchInspection, MatchReplay, RecordedCombat } from "./inspection-types.js";

const recordedCombats = new WeakMap<MatchEngine, RecordedCombat[]>();

function recordingsFor(engine: MatchEngine): RecordedCombat[] {
  const existing = recordedCombats.get(engine);
  if (existing !== undefined) {
    return existing;
  }
  const created: RecordedCombat[] = [];
  recordedCombats.set(engine, created);
  return created;
}

export function recordResolvedCombat(
  engine: MatchEngine,
  combatId: string,
  input: CombatInput,
  result: CombatResult,
): void {
  const parsedInput = combatInputSchema.parse(cloneJson(input));
  const clonedResult = cloneJson(result);
  recordingsFor(engine).push({
    combatId,
    seed: parsedInput.seed,
    input: parsedInput,
    result: clonedResult,
    inspection: inspectCombatResult(combatId, clonedResult, parsedInput.seed),
  });
}

export function getRecordedCombats(engine: MatchEngine): readonly RecordedCombat[] {
  return recordingsFor(engine).map((entry) => cloneJson(entry));
}

function combatsFromReplay(engine: MatchEngine): RecordedCombat[] {
  const recorded = getRecordedCombats(engine);
  if (recorded.length > 0) {
    return [...recorded];
  }
  const replay = engine.getReplay();
  return replay.combatResults.map((entry) => {
    const inspection = inspectCombatResult(entry.combatId, entry.result, replay.seed);
    return {
      combatId: entry.combatId,
      seed: inspection.seed,
      input: null,
      result: cloneJson(entry.result),
      inspection,
    };
  });
}

export function recordMatchReplay(engine: MatchEngine): MatchReplay {
  const replay = engine.getReplay();
  return {
    seed: replay.seed,
    commands: replay.commands.map((command) => cloneJson(command)),
    events: replay.events.map((event) => cloneJson(event)),
    actions: replay.actions.map((action) => cloneJson(action)),
    combats: combatsFromReplay(engine),
    finalState: replay.finalState === null ? null : cloneJson(replay.finalState),
    finalStateHash: replay.finalState === null ? null : hashCanonical(replay.finalState),
    liveStateHash: engine.hashState(),
  };
}

export function inspectMatch(engine: MatchEngine): MatchInspection {
  const replay = recordMatchReplay(engine);
  const state = engine.getState();
  return {
    seed: replay.seed,
    stateHash: replay.liveStateHash,
    phase: state.phase,
    matchEvents: replay.events.map((event) => cloneJson(event)),
    combats: replay.combats.map((combat) => cloneJson(combat.inspection)),
  };
}
