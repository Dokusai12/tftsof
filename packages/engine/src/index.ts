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
export { MATCH_ASSUMPTIONS, ASSUMPTION_STATUS } from "./assumptions.js";
export { describeRound, type RoundDescriptor, type RoundKind } from "./rounds/schedule.js";
export type { PendingCombat, CombatResolver } from "./combat/handoff.js";
export { hashCanonical } from "./hash.js";

export const ENGINE_PACKAGE_STATUS = "match_lifecycle" as const;

/** Simulation entry: importable from Node without a browser. */
export function assertSimulationRuntime(): void {
  const maybeWindow = (globalThis as { window?: unknown }).window;
  if (maybeWindow !== undefined) {
    throw new Error("Authoritative simulation must not depend on a browser window.");
  }
}
