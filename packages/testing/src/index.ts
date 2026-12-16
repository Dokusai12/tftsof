import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { validateContentPack, type ContentValidationResult } from "@cinderwell/content";
import { createSeededRng } from "@cinderwell/engine";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

export function stubPackPath(): string {
  return resolve(repoRoot, "assets/packs/cinderwell-core-stub/pack.json");
}

export function invalidStubPath(): string {
  return resolve(repoRoot, "assets/packs/cinderwell-core-stub/INVALID.example.json");
}

export function loadJson(path: string): unknown {
  return JSON.parse(readFileSync(path, "utf8")) as unknown;
}

export function validateStubPack(): ContentValidationResult {
  return validateContentPack(loadJson(stubPackPath()));
}

export function sampleRngSequence(seed: string, count: number): number[] {
  const rng = createSeededRng(seed);
  return Array.from({ length: count }, () => rng.nextUint32());
}

export {
  createCommandCursor,
  playLegalPlanningTurn,
  readyLivingPlayersInLobby,
} from "./legal-bot.js";
export { parseSimulateArgs, matchSeed, DEFAULT_SIMULATE_MATCHES } from "./simulate-args.js";
export {
  HEADLESS_PLAYER_COUNT,
  matchesAreRepeatable,
  runHeadlessMatch,
  type HeadlessMatchResult,
} from "./simulate-match.js";
export {
  batchSucceeded,
  formatBatchReport,
  runHeadlessBatch,
  type HeadlessBatchResult,
} from "./simulate-batch.js";
export { runSimulateCli } from "./simulate-cli.js";
