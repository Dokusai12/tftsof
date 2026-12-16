import type { CombatInput, CombatResult, CombatUnitSnapshot } from "@cinderwell/combat";
import type { GameEvent, MatchPhase, MatchState, PlayerCommand } from "@cinderwell/protocol";

import type { EngineAction } from "../match/types.js";

export interface CombatAmountByUnit {
  readonly unitId: string;
  readonly amount: number;
}

export interface CombatInspection {
  readonly combatId: string;
  readonly seed: string;
  readonly winner: CombatResult["winner"];
  readonly durationTicks: number;
  readonly events: readonly unknown[];
  readonly damageDealt: readonly CombatAmountByUnit[];
  readonly totalDamageDealt: number;
  readonly healing: readonly CombatAmountByUnit[];
  readonly totalHealing: number;
  readonly survivors: readonly CombatUnitSnapshot[];
  readonly playerDamage: number;
  readonly finalStateHash: string;
}

export interface RecordedCombat {
  readonly combatId: string;
  readonly seed: string;
  readonly input: CombatInput | null;
  readonly result: CombatResult;
  readonly inspection: CombatInspection;
}

export interface MatchReplay {
  readonly seed: string;
  readonly commands: readonly PlayerCommand[];
  readonly events: readonly GameEvent[];
  readonly actions: readonly EngineAction[];
  readonly combats: readonly RecordedCombat[];
  readonly finalState: MatchState | null;
  readonly finalStateHash: string | null;
  readonly liveStateHash: string;
}

export interface MatchInspection {
  readonly seed: string;
  readonly stateHash: string;
  readonly phase: MatchPhase;
  readonly matchEvents: readonly GameEvent[];
  readonly combats: readonly CombatInspection[];
}
