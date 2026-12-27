import type { MatchState } from "@cinderwell/protocol";

import { EngineNotImplementedError } from "../commands/apply.js";

export interface CreateMatchRequest {
  readonly seed: string;
  readonly contentPackId: string;
}

export function createMatch(_request: CreateMatchRequest): MatchState {
  throw new EngineNotImplementedError("Match creation");
}
