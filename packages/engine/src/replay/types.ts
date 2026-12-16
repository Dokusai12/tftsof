import type { GameEvent, MatchState, PlayerCommand } from "@cinderwell/protocol";

import type { EngineAction, EngineReplayCombat, EngineSave } from "../match/types.js";

export interface ReplayRecord {
  readonly seed: string;
  readonly commands: readonly PlayerCommand[];
  readonly events: readonly GameEvent[];
  readonly combatResults: readonly EngineReplayCombat[];
  readonly actions: readonly EngineAction[];
  readonly finalState: MatchState | null;
  readonly save: EngineSave | null;
}
