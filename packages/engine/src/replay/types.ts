import type { GameEvent, MatchState, PlayerCommand } from "@cinderwell/protocol";

export interface ReplayRecord {
  readonly seed: string;
  readonly commands: readonly PlayerCommand[];
  readonly events: readonly GameEvent[];
  readonly finalState: MatchState | null;
}
