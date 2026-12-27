export { createSeededRng, type SeededRng } from "./random/rng.js";
export {
  parsePlayerCommand,
  applyPlayerCommand,
  EngineNotImplementedError,
} from "./commands/apply.js";
export { createMatch, type CreateMatchRequest } from "./match/create.js";
export type { ReplayRecord } from "./replay/types.js";

export const ENGINE_PACKAGE_STATUS = "foundation" as const;

/** Simulation entry: importable from Node without a browser. */
export function assertSimulationRuntime(): void {
  const maybeWindow = (globalThis as { window?: unknown }).window;
  if (maybeWindow !== undefined) {
    throw new Error("Authoritative simulation must not depend on a browser window.");
  }
}
