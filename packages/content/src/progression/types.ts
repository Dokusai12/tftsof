import type { ChampionCombatStats } from "@cinderwell/protocol";

/**
 * Original Cinderwell match-progression content.
 * Every numeric threshold in this folder is a labelled assumption unless a
 * comment names a verified or partially verified reference rule.
 */

export const ASSUMPTION = "assumption" as const;

export type UnlockCondition =
  | { readonly kind: "all"; readonly conditions: readonly UnlockCondition[] }
  | { readonly kind: "reach_level"; readonly level: number }
  | {
      readonly kind: "unique_champions_with_any_trait";
      readonly traitIds: readonly string[];
      readonly count: number;
    }
  | {
      readonly kind: "unique_star_levels_with_any_trait";
      readonly traitIds: readonly string[];
      readonly count: number;
    }
  | {
      readonly kind: "field_star";
      readonly minStar: number;
      readonly traitId?: string;
      readonly championId?: string;
    }
  | { readonly kind: "win_streak"; readonly length: number }
  | {
      readonly kind: "loss_streak_at_level";
      readonly length: number;
      readonly level: number;
    }
  | { readonly kind: "rerolls_in_planning"; readonly count: number }
  | {
      readonly kind: "player_damage_while_fielding_trait";
      readonly damage: number;
      readonly traitId: string;
    }
  | {
      readonly kind: "gold_at_end_of_combat";
      readonly gold: number;
      readonly minLevel: number;
    }
  | {
      readonly kind: "interest_while_fielding_trait";
      readonly interest: number;
      readonly traitId: string;
    }
  | {
      readonly kind: "front_row_champion_count";
      readonly maxCount: number;
      readonly minLevel: number;
    }
  | {
      readonly kind: "unique_non_unique_traits";
      readonly count: number;
      readonly minLevel: number;
    }
  | { readonly kind: "quest_complete"; readonly questId: string };

export interface UnlockQuestDefinition {
  readonly championId: string;
  readonly name: string;
  readonly description: string;
  readonly condition: UnlockCondition;
  readonly numbersStatus: typeof ASSUMPTION;
}

export type QuestReward =
  | { readonly kind: "gold"; readonly amount: number }
  | { readonly kind: "experience"; readonly amount: number }
  | { readonly kind: "free_rerolls"; readonly amount: number };

export interface SetQuestTier {
  readonly threshold: number;
  readonly reward: QuestReward;
}

export interface SetQuestDefinition {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly counterId: string;
  readonly tiers: readonly SetQuestTier[];
  readonly numbersStatus: typeof ASSUMPTION;
}

export type OpeningEncounterEffect =
  | { readonly kind: "gold"; readonly amount: number }
  | { readonly kind: "experience"; readonly amount: number }
  | { readonly kind: "free_rerolls"; readonly amount: number }
  | { readonly kind: "grant_champion"; readonly cost: number };

export interface OpeningEncounterOption {
  readonly id: string;
  readonly label: string;
  readonly effect: OpeningEncounterEffect;
}

export interface OpeningEncounterDefinition {
  readonly id: string;
  readonly name: string;
  readonly summary: string;
  readonly options: readonly OpeningEncounterOption[];
  readonly numbersStatus: typeof ASSUMPTION;
}

export interface PveEnemyType {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly stats: ChampionCombatStats;
  readonly numbersStatus: typeof ASSUMPTION;
}

export interface PveSpawn {
  readonly enemyTypeId: string;
  readonly hex: { readonly q: number; readonly r: number };
  readonly starLevel: number;
}

export interface PveEncounterDefinition {
  readonly id: string;
  readonly name: string;
  readonly stageLabel: string | null;
  readonly minStage: number;
  readonly maxStage: number | null;
  readonly roundInStage: number | null;
  readonly spawns: readonly PveSpawn[];
  readonly numbersStatus: typeof ASSUMPTION;
}

export interface LootTableRow {
  readonly minStage: number;
  readonly maxStage: number | null;
  readonly winGold: number;
  readonly lossGold: number;
  readonly winChampionCost: number | null;
  readonly numbersStatus: typeof ASSUMPTION;
}

export interface DraftStageRule {
  readonly minStage: number;
  readonly maxStage: number | null;
  readonly costs: readonly number[];
  readonly numbersStatus: typeof ASSUMPTION;
}

export interface SharedDraftRules {
  readonly offerCount: number;
  readonly pairSize: number;
  readonly pickOrder: "lowest_health_then_player_id";
  readonly offerCountStatus: typeof ASSUMPTION;
  readonly pickOrderStatus: "unverified";
  readonly stageCosts: readonly DraftStageRule[];
}

export interface CinderwellProgressionContent {
  readonly unlockQuests: readonly UnlockQuestDefinition[];
  readonly setQuests: readonly SetQuestDefinition[];
  readonly openingEncounters: readonly OpeningEncounterDefinition[];
  readonly pveEnemyTypes: readonly PveEnemyType[];
  readonly pveEncounters: readonly PveEncounterDefinition[];
  readonly lootTable: readonly LootTableRow[];
  readonly draftRules: SharedDraftRules;
  readonly uniqueTraitIds: readonly string[];
}
