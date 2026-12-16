import type { MatchState } from "@cinderwell/protocol";

import { MatchEngine } from "./engine.js";
import type { CreateMatchRequest } from "./types.js";

export type { CreateMatchRequest };

export function createMatch(request: CreateMatchRequest): MatchState {
  return MatchEngine.create(request).getState();
}

export { createMatchEngine, MatchEngine } from "./engine.js";
