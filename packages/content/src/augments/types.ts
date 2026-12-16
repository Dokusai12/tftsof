export const AUGMENT_TIERS = ["silver", "gold", "prismatic"] as const;
export type AugmentTier = (typeof AUGMENT_TIERS)[number];

export const AUGMENT_CATEGORIES = [
  "economy",
  "combat",
  "items",
  "levels",
  "shops",
  "rules",
] as const;
export type AugmentCategory = (typeof AUGMENT_CATEGORIES)[number];

export const AUGMENT_IMPLEMENTATIONS = ["implemented", "unimplemented"] as const;
export type AugmentImplementation = (typeof AUGMENT_IMPLEMENTATIONS)[number];

export const TEAM_STATS = [
  "health",
  "attackDamage",
  "abilityPower",
  "armor",
  "magicResist",
  "attackSpeed",
  "critChance",
  "startingMana",
  "omnivamp",
  "damageAmp",
] as const;
export type TeamStat = (typeof TEAM_STATS)[number];

export const TEAM_TARGETS = ["team", "front", "back", "carries", "tanks", "summons"] as const;
export type TeamTarget = (typeof TEAM_TARGETS)[number];

export const ITEM_KINDS = ["component", "completed", "consumable", "emblem", "artifact"] as const;
export type ItemKind = (typeof ITEM_KINDS)[number];

export type AugmentCondition =
  | { readonly kind: "always" }
  | { readonly kind: "gold_lt"; readonly value: number }
  | { readonly kind: "gold_gte"; readonly value: number }
  | { readonly kind: "gold_multiple"; readonly value: number }
  | { readonly kind: "gold_parity"; readonly parity: "odd" | "even" }
  | { readonly kind: "health_lte"; readonly value: number }
  | { readonly kind: "health_gte"; readonly value: number }
  | { readonly kind: "level_gte"; readonly value: number }
  | { readonly kind: "level_lte"; readonly value: number }
  | { readonly kind: "stage_lte"; readonly value: number }
  | { readonly kind: "stage_gte"; readonly value: number }
  | { readonly kind: "win_streak_gte"; readonly value: number }
  | { readonly kind: "loss_streak_gte"; readonly value: number }
  | { readonly kind: "bench_full" }
  | { readonly kind: "board_full" }
  | { readonly kind: "shop_locked" };

type WithWhen<T> = T & { readonly when?: AugmentCondition };

export type AugmentEffectSpec = WithWhen<
  | { readonly kind: "grant_gold"; readonly amount: number }
  | { readonly kind: "lose_gold"; readonly amount: number }
  | { readonly kind: "grant_xp"; readonly amount: number }
  | { readonly kind: "grant_player_health"; readonly amount: number }
  | { readonly kind: "grant_free_rerolls"; readonly amount: number }
  | { readonly kind: "grant_item_kind"; readonly itemKind: ItemKind; readonly count: number }
  | {
      readonly kind: "grant_champion";
      readonly cost: number;
      readonly starLevel: 1 | 2 | 3;
      readonly count: number;
    }
  | { readonly kind: "delayed_gold"; readonly amount: number; readonly afterRounds: number }
  | { readonly kind: "delayed_xp"; readonly amount: number; readonly afterRounds: number }
  | { readonly kind: "delayed_item_kind"; readonly itemKind: ItemKind; readonly count: number; readonly afterRounds: number }
  | { readonly kind: "add_base_income"; readonly amount: number }
  | { readonly kind: "add_win_gold"; readonly amount: number }
  | { readonly kind: "add_loss_gold"; readonly amount: number }
  | { readonly kind: "add_streak_gold"; readonly amount: number }
  | { readonly kind: "add_interest_cap"; readonly amount: number }
  | { readonly kind: "set_interest_threshold"; readonly goldPerInterest: number }
  | { readonly kind: "interest_from_bench" }
  | { readonly kind: "on_combat_gold"; readonly outcome: "win" | "loss" | "any"; readonly amount: number }
  | { readonly kind: "on_kill_gold"; readonly amount: number; readonly cap: number }
  | { readonly kind: "on_level_gold"; readonly amount: number }
  | { readonly kind: "on_sell_gold"; readonly amount: number; readonly minStar: 1 | 2 | 3 }
  | { readonly kind: "stage_start_gold"; readonly amount: number }
  | { readonly kind: "loan"; readonly goldNow: number; readonly repayPerRound: number; readonly rounds: number }
  | {
      readonly kind: "team_stat";
      readonly stat: TeamStat;
      readonly amount: number;
      readonly target: TeamTarget;
    }
  | { readonly kind: "combat_start_shield"; readonly amount: number; readonly target: TeamTarget }
  | { readonly kind: "combat_start_heal"; readonly amount: number; readonly target: TeamTarget }
  | { readonly kind: "first_cast_bonus"; readonly amount: number }
  | { readonly kind: "overtime_resist"; readonly percent: number }
  | { readonly kind: "player_damage_delta"; readonly amount: number }
  | { readonly kind: "xp_cost_delta"; readonly amount: number }
  | { readonly kind: "buy_xp_bundle"; readonly goldCost: number; readonly xpAmount: number }
  | { readonly kind: "passive_xp_delta"; readonly amount: number }
  | { readonly kind: "extra_board_slot"; readonly amount: number }
  | { readonly kind: "extra_bench_slot"; readonly amount: number }
  | { readonly kind: "extra_item_slot"; readonly amount: number }
  | { readonly kind: "shop_offer_count"; readonly amount: number }
  | { readonly kind: "reroll_cost_delta"; readonly amount: number }
  | { readonly kind: "guaranteed_shop_cost"; readonly cost: number; readonly slots: number }
  | { readonly kind: "shop_lock_persists" }
  | { readonly kind: "free_shop_refresh_each_round"; readonly amount: number }
  | { readonly kind: "rule_flag"; readonly ruleId: string; readonly value: number | boolean | string }
  | { readonly kind: "augment_reroll"; readonly amount: number }
  | { readonly kind: "grant_choice"; readonly options: readonly string[] }
>;

export interface CinderwellAugmentCatalogueEntry {
  readonly id: string;
  readonly name: string;
  readonly tier: AugmentTier;
  readonly category: AugmentCategory;
  readonly description: string;
  readonly effectHandlerId: string;
  readonly changesMatchRules: boolean;
  readonly implementation: AugmentImplementation;
  readonly unimplementedReason?: string;
  readonly effects: readonly AugmentEffectSpec[];
}

export interface AugmentPlayerView {
  readonly gold: number;
  readonly health: number;
  readonly level: number;
  readonly stage: number;
  readonly winStreak: number;
  readonly lossStreak: number;
  readonly benchOccupied: number;
  readonly benchSlots: number;
  readonly boardOccupied: number;
  readonly boardCapacity: number;
  readonly shopLocked: boolean;
}

export type ResolvedAugmentEffect =
  | { readonly kind: "grant_gold"; readonly amount: number }
  | { readonly kind: "lose_gold"; readonly amount: number }
  | { readonly kind: "grant_xp"; readonly amount: number }
  | { readonly kind: "grant_player_health"; readonly amount: number }
  | { readonly kind: "grant_free_rerolls"; readonly amount: number }
  | { readonly kind: "grant_item_kind"; readonly itemKind: ItemKind; readonly count: number }
  | {
      readonly kind: "grant_champion";
      readonly cost: number;
      readonly starLevel: 1 | 2 | 3;
      readonly count: number;
    }
  | { readonly kind: "delayed_gold"; readonly amount: number; readonly afterRounds: number }
  | { readonly kind: "delayed_xp"; readonly amount: number; readonly afterRounds: number }
  | {
      readonly kind: "delayed_item_kind";
      readonly itemKind: ItemKind;
      readonly count: number;
      readonly afterRounds: number;
    }
  | { readonly kind: "add_base_income"; readonly amount: number }
  | { readonly kind: "add_win_gold"; readonly amount: number }
  | { readonly kind: "add_loss_gold"; readonly amount: number }
  | { readonly kind: "add_streak_gold"; readonly amount: number }
  | { readonly kind: "add_interest_cap"; readonly amount: number }
  | { readonly kind: "set_interest_threshold"; readonly goldPerInterest: number }
  | { readonly kind: "interest_from_bench" }
  | { readonly kind: "on_combat_gold"; readonly outcome: "win" | "loss" | "any"; readonly amount: number }
  | { readonly kind: "on_kill_gold"; readonly amount: number; readonly cap: number }
  | { readonly kind: "on_level_gold"; readonly amount: number }
  | { readonly kind: "on_sell_gold"; readonly amount: number; readonly minStar: 1 | 2 | 3 }
  | { readonly kind: "stage_start_gold"; readonly amount: number }
  | {
      readonly kind: "loan";
      readonly goldNow: number;
      readonly repayPerRound: number;
      readonly rounds: number;
    }
  | {
      readonly kind: "team_stat";
      readonly stat: TeamStat;
      readonly amount: number;
      readonly target: TeamTarget;
    }
  | { readonly kind: "combat_start_shield"; readonly amount: number; readonly target: TeamTarget }
  | { readonly kind: "combat_start_heal"; readonly amount: number; readonly target: TeamTarget }
  | { readonly kind: "first_cast_bonus"; readonly amount: number }
  | { readonly kind: "overtime_resist"; readonly percent: number }
  | { readonly kind: "player_damage_delta"; readonly amount: number }
  | { readonly kind: "xp_cost_delta"; readonly amount: number }
  | { readonly kind: "buy_xp_bundle"; readonly goldCost: number; readonly xpAmount: number }
  | { readonly kind: "passive_xp_delta"; readonly amount: number }
  | { readonly kind: "extra_board_slot"; readonly amount: number }
  | { readonly kind: "extra_bench_slot"; readonly amount: number }
  | { readonly kind: "extra_item_slot"; readonly amount: number }
  | { readonly kind: "shop_offer_count"; readonly amount: number }
  | { readonly kind: "reroll_cost_delta"; readonly amount: number }
  | { readonly kind: "guaranteed_shop_cost"; readonly cost: number; readonly slots: number }
  | { readonly kind: "shop_lock_persists" }
  | { readonly kind: "free_shop_refresh_each_round"; readonly amount: number }
  | { readonly kind: "rule_flag"; readonly ruleId: string; readonly value: number | boolean | string }
  | { readonly kind: "augment_reroll"; readonly amount: number }
  | { readonly kind: "grant_choice"; readonly options: readonly string[] }
  | { readonly kind: "skipped_condition"; readonly specKind: AugmentEffectSpec["kind"] };

export interface AugmentResolution {
  readonly handlerId: string;
  readonly augmentId: string;
  readonly effects: readonly ResolvedAugmentEffect[];
}

export type AugmentHandler = (
  augmentId: string,
  input: AugmentPlayerView,
) => AugmentResolution;
