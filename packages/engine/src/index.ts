export { createSeededRng, restoreSeededRng, shuffleInPlace, type SeededRng } from "./random/rng.js";
export {
  parsePlayerCommand,
  applyPlayerCommand,
  EngineNotImplementedError,
} from "./commands/apply.js";
export { COMMAND_REASONS } from "./commands/reasons.js";
export { createMatch, createMatchEngine, MatchEngine, type CreateMatchRequest } from "./match/create.js";
export { parseEngineSave, restoreEngine, serializeEngine } from "./match/serialize.js";
export { ENGINE_SAVE_VERSION, type EngineSave } from "./match/types.js";
export type { ReplayRecord } from "./replay/types.js";
export { createReplayRecord, replayCommands, restoreReplay } from "./replay/replay.js";
export type {
  CombatAmountByUnit,
  CombatInspection,
  MatchInspection,
  MatchReplay,
  RecordedCombat,
} from "./replay/inspection-types.js";
export { inspectCombatResult } from "./replay/combat-inspection.js";
export { getRecordedCombats, inspectMatch, recordMatchReplay } from "./replay/recorder.js";
export { inspectReplayedCombat, replayMatch, replayRecordedCombat } from "./replay/playback.js";
export { MATCH_ASSUMPTIONS, ASSUMPTION_STATUS } from "./assumptions.js";
export { describeRound, type RoundDescriptor, type RoundKind } from "./rounds/schedule.js";
export type { PendingCombat, CombatResolver } from "./combat/handoff.js";
export { hashCanonical } from "./hash.js";
export {
  INTERNAL_SLICE_BASE_STATS,
  INTERNAL_SLICE_CHAMPIONS,
  INTERNAL_SLICE_DISCLAIMER,
  INTERNAL_SLICE_PACK,
  INTERNAL_SLICE_PACK_ID,
  INTERNAL_SLICE_PVE_DUMMY,
} from "./content/internal-slice-roster.js";

export const ENGINE_PACKAGE_STATUS = "wave1_headless_slice" as const;

/** Simulation entry: importable from Node without a browser. */
export function assertSimulationRuntime(): void {
  const maybeWindow = (globalThis as { window?: unknown }).window;
  if (maybeWindow !== undefined) {
    throw new Error("Authoritative simulation must not depend on a browser window.");
  }
}
