import type { ChampionDefinition } from "@cinderwell/content";
import type {
  ChampionCombatStats,
  MatchState,
  PlayerCommand,
  PlayerId,
} from "@cinderwell/protocol";

export const AI_PLAYSTYLES = ["economy_leveling", "reroll", "flexible_adaptive"] as const;
export type AiPlaystyle = (typeof AI_PLAYSTYLES)[number];

export const AI_DIFFICULTIES = ["easy", "medium", "hard"] as const;
export type AiDifficulty = (typeof AI_DIFFICULTIES)[number];

export interface AiContentView {
  readonly champions: readonly ChampionDefinition[];
  readonly combatStatsByChampionId?: Readonly<Record<string, ChampionCombatStats>>;
}

export interface AiDecisionRequest {
  readonly match: MatchState;
  readonly playerId: PlayerId | string;
  readonly seed: string;
  /** Next command sequence expected by the engine for this player. */
  readonly sequence?: number;
  readonly playstyle?: AiPlaystyle;
  readonly difficulty?: AiDifficulty;
  readonly content?: AiContentView;
}

export interface AiTurnPlan {
  readonly commands: readonly PlayerCommand[];
  readonly playstyle: AiPlaystyle;
  readonly difficulty: AiDifficulty;
}

export interface PlaystyleWeights {
  readonly interest: number;
  readonly leveling: number;
  readonly reroll: number;
  readonly upgrades: number;
  readonly boardStrength: number;
  readonly healthPressure: number;
}

export const DEFAULT_PLAYSTYLE: AiPlaystyle = "flexible_adaptive";
export const DEFAULT_DIFFICULTY: AiDifficulty = "medium";
