import type {
  AugmentCondition,
  AugmentEffectSpec,
  AugmentPlayerView,
  AugmentResolution,
  CinderwellAugmentCatalogueEntry,
  ResolvedAugmentEffect,
} from "./types.js";

export const DEFAULT_AUGMENT_PLAYER_VIEW: AugmentPlayerView = {
  gold: 24,
  health: 72,
  level: 6,
  stage: 3,
  winStreak: 1,
  lossStreak: 0,
  benchOccupied: 4,
  benchSlots: 9,
  boardOccupied: 6,
  boardCapacity: 6,
  shopLocked: false,
};

export function conditionHolds(condition: AugmentCondition | undefined, input: AugmentPlayerView): boolean {
  if (condition === undefined || condition.kind === "always") {
    return true;
  }
  switch (condition.kind) {
    case "gold_lt":
      return input.gold < condition.value;
    case "gold_gte":
      return input.gold >= condition.value;
    case "gold_multiple":
      return condition.value > 0 && input.gold % condition.value === 0;
    case "gold_parity":
      return condition.parity === "odd" ? input.gold % 2 === 1 : input.gold % 2 === 0;
    case "health_lte":
      return input.health <= condition.value;
    case "health_gte":
      return input.health >= condition.value;
    case "level_gte":
      return input.level >= condition.value;
    case "level_lte":
      return input.level <= condition.value;
    case "stage_lte":
      return input.stage <= condition.value;
    case "stage_gte":
      return input.stage >= condition.value;
    case "win_streak_gte":
      return input.winStreak >= condition.value;
    case "loss_streak_gte":
      return input.lossStreak >= condition.value;
    case "bench_full":
      return input.benchOccupied >= input.benchSlots;
    case "board_full":
      return input.boardOccupied >= input.boardCapacity;
    case "shop_locked":
      return input.shopLocked;
    default: {
      const exhaustive: never = condition;
      return exhaustive;
    }
  }
}

function resolveSpec(spec: AugmentEffectSpec, input: AugmentPlayerView): ResolvedAugmentEffect {
  if ("when" in spec && spec.when !== undefined && !conditionHolds(spec.when, input)) {
    return { kind: "skipped_condition", specKind: spec.kind };
  }

  switch (spec.kind) {
    case "grant_gold":
      return { kind: "grant_gold", amount: spec.amount };
    case "lose_gold":
      return { kind: "lose_gold", amount: spec.amount };
    case "grant_xp":
      return { kind: "grant_xp", amount: spec.amount };
    case "grant_player_health":
      return { kind: "grant_player_health", amount: spec.amount };
    case "grant_free_rerolls":
      return { kind: "grant_free_rerolls", amount: spec.amount };
    case "grant_item_kind":
      return { kind: "grant_item_kind", itemKind: spec.itemKind, count: spec.count };
    case "grant_champion":
      return {
        kind: "grant_champion",
        cost: spec.cost,
        starLevel: spec.starLevel,
        count: spec.count,
      };
    case "delayed_gold":
      return { kind: "delayed_gold", amount: spec.amount, afterRounds: spec.afterRounds };
    case "delayed_xp":
      return { kind: "delayed_xp", amount: spec.amount, afterRounds: spec.afterRounds };
    case "delayed_item_kind":
      return {
        kind: "delayed_item_kind",
        itemKind: spec.itemKind,
        count: spec.count,
        afterRounds: spec.afterRounds,
      };
    case "add_base_income":
      return { kind: "add_base_income", amount: spec.amount };
    case "add_win_gold":
      return { kind: "add_win_gold", amount: spec.amount };
    case "add_loss_gold":
      return { kind: "add_loss_gold", amount: spec.amount };
    case "add_streak_gold":
      return { kind: "add_streak_gold", amount: spec.amount };
    case "add_interest_cap":
      return { kind: "add_interest_cap", amount: spec.amount };
    case "set_interest_threshold":
      return { kind: "set_interest_threshold", goldPerInterest: spec.goldPerInterest };
    case "interest_from_bench":
      return { kind: "interest_from_bench" };
    case "on_combat_gold":
      return { kind: "on_combat_gold", outcome: spec.outcome, amount: spec.amount };
    case "on_kill_gold":
      return { kind: "on_kill_gold", amount: spec.amount, cap: spec.cap };
    case "on_level_gold":
      return { kind: "on_level_gold", amount: spec.amount };
    case "on_sell_gold":
      return { kind: "on_sell_gold", amount: spec.amount, minStar: spec.minStar };
    case "stage_start_gold":
      return { kind: "stage_start_gold", amount: spec.amount };
    case "loan":
      return {
        kind: "loan",
        goldNow: spec.goldNow,
        repayPerRound: spec.repayPerRound,
        rounds: spec.rounds,
      };
    case "team_stat":
      return { kind: "team_stat", stat: spec.stat, amount: spec.amount, target: spec.target };
    case "combat_start_shield":
      return { kind: "combat_start_shield", amount: spec.amount, target: spec.target };
    case "combat_start_heal":
      return { kind: "combat_start_heal", amount: spec.amount, target: spec.target };
    case "first_cast_bonus":
      return { kind: "first_cast_bonus", amount: spec.amount };
    case "overtime_resist":
      return { kind: "overtime_resist", percent: spec.percent };
    case "player_damage_delta":
      return { kind: "player_damage_delta", amount: spec.amount };
    case "xp_cost_delta":
      return { kind: "xp_cost_delta", amount: spec.amount };
    case "buy_xp_bundle":
      return { kind: "buy_xp_bundle", goldCost: spec.goldCost, xpAmount: spec.xpAmount };
    case "passive_xp_delta":
      return { kind: "passive_xp_delta", amount: spec.amount };
    case "extra_board_slot":
      return { kind: "extra_board_slot", amount: spec.amount };
    case "extra_bench_slot":
      return { kind: "extra_bench_slot", amount: spec.amount };
    case "extra_item_slot":
      return { kind: "extra_item_slot", amount: spec.amount };
    case "shop_offer_count":
      return { kind: "shop_offer_count", amount: spec.amount };
    case "reroll_cost_delta":
      return { kind: "reroll_cost_delta", amount: spec.amount };
    case "guaranteed_shop_cost":
      return { kind: "guaranteed_shop_cost", cost: spec.cost, slots: spec.slots };
    case "shop_lock_persists":
      return { kind: "shop_lock_persists" };
    case "free_shop_refresh_each_round":
      return { kind: "free_shop_refresh_each_round", amount: spec.amount };
    case "rule_flag":
      return { kind: "rule_flag", ruleId: spec.ruleId, value: spec.value };
    case "augment_reroll":
      return { kind: "augment_reroll", amount: spec.amount };
    case "grant_choice":
      return { kind: "grant_choice", options: spec.options };
    default: {
      const exhaustive: never = spec;
      return exhaustive;
    }
  }
}

export function applyAugmentSpecs(
  entry: CinderwellAugmentCatalogueEntry,
  input: AugmentPlayerView,
): AugmentResolution {
  if (entry.implementation !== "implemented") {
    throw new Error(
      `Augment '${entry.id}' is marked unimplemented and has no content handler.`,
    );
  }
  if (entry.effects.length === 0) {
    throw new Error(`Implemented augment '${entry.id}' has no effect specs.`);
  }
  return {
    handlerId: entry.effectHandlerId,
    augmentId: entry.id,
    effects: entry.effects.map((spec) => resolveSpec(spec, input)),
  };
}
