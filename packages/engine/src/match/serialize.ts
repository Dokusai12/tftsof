import type { ContentPack } from "@cinderwell/content";
import { matchStateSchema } from "@cinderwell/protocol";

import { MatchEngine } from "./engine.js";
import { ENGINE_SAVE_VERSION, type EngineSave } from "./types.js";

export function serializeEngine(engine: MatchEngine): string {
  return engine.serialize();
}

export function parseEngineSave(raw: unknown): EngineSave {
  if (typeof raw === "string") {
    return parseEngineSave(JSON.parse(raw) as unknown);
  }
  if (typeof raw !== "object" || raw === null) {
    throw new Error("Engine save must be an object.");
  }
  const candidate = raw as Partial<EngineSave>;
  if (candidate.saveVersion !== ENGINE_SAVE_VERSION) {
    throw new Error("Engine save version is missing or unsupported.");
  }
  if (typeof candidate.seed !== "string" || candidate.seed.length === 0) {
    throw new Error("Engine save seed must be a non-empty string.");
  }
  if (typeof candidate.contentPackId !== "string" || candidate.contentPackId.length === 0) {
    throw new Error("Engine save contentPackId must be a non-empty string.");
  }
  if (candidate.match === undefined || candidate.session === undefined) {
    throw new Error("Engine save is missing match or session state.");
  }
  matchStateSchema.parse(candidate.match);
  return candidate as EngineSave;
}

export function restoreEngine(raw: unknown, contentPack?: ContentPack): MatchEngine {
  return MatchEngine.restore(parseEngineSave(raw), contentPack);
}
