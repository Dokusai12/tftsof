import type { ChampionDefinition } from "@cinderwell/content";
import type { UnlockCondition, UnlockQuestDefinition } from "@cinderwell/content";
import type { PlayerState } from "@cinderwell/protocol";

import type { PlayerProgressionState } from "./types.js";

export interface UnlockEvaluationContext {
  readonly player: PlayerState;
  readonly champions: readonly ChampionDefinition[];
  readonly progression: PlayerProgressionState;
  readonly uniqueTraitIds: readonly string[];
}

function fieldedUnits(player: PlayerState) {
  return player.board;
}

function championMap(champions: readonly ChampionDefinition[]): Map<string, ChampionDefinition> {
  return new Map(champions.map((champion) => [champion.id, champion]));
}

function uniqueFieldedWithTraits(
  context: UnlockEvaluationContext,
  traitIds: readonly string[],
): ChampionDefinition[] {
  const byId = championMap(context.champions);
  const wanted = new Set(traitIds);
  const seen = new Set<string>();
  const matched: ChampionDefinition[] = [];
  for (const unit of fieldedUnits(context.player)) {
    if (seen.has(unit.championId)) {
      continue;
    }
    const champion = byId.get(unit.championId);
    if (champion === undefined) {
      continue;
    }
    if (champion.traitIds.some((traitId) => wanted.has(traitId))) {
      seen.add(unit.championId);
      matched.push(champion);
    }
  }
  return matched;
}

function uniqueStarLevels(context: UnlockEvaluationContext, traitIds: readonly string[]): number {
  const byId = championMap(context.champions);
  const wanted = new Set(traitIds);
  const highest = new Map<string, number>();
  for (const unit of fieldedUnits(context.player)) {
    const champion = byId.get(unit.championId);
    if (champion === undefined) {
      continue;
    }
    if (!champion.traitIds.some((traitId) => wanted.has(traitId))) {
      continue;
    }
    highest.set(unit.championId, Math.max(highest.get(unit.championId) ?? 0, unit.starLevel));
  }
  let total = 0;
  for (const star of highest.values()) {
    total += star;
  }
  return total;
}

function fieldsTrait(context: UnlockEvaluationContext, traitId: string): boolean {
  return uniqueFieldedWithTraits(context, [traitId]).length > 0;
}

function uniqueNonUniqueTraits(context: UnlockEvaluationContext): number {
  const byId = championMap(context.champions);
  const uniqueTraits = new Set(context.uniqueTraitIds);
  const seenChampions = new Set<string>();
  const traits = new Set<string>();
  for (const unit of fieldedUnits(context.player)) {
    if (seenChampions.has(unit.championId)) {
      continue;
    }
    seenChampions.add(unit.championId);
    const champion = byId.get(unit.championId);
    if (champion === undefined) {
      continue;
    }
    for (const traitId of champion.traitIds) {
      if (!uniqueTraits.has(traitId)) {
        traits.add(traitId);
      }
    }
  }
  return traits.size;
}

export function conditionMet(condition: UnlockCondition, context: UnlockEvaluationContext): boolean {
  switch (condition.kind) {
    case "all":
      return condition.conditions.every((child) => conditionMet(child, context));
    case "reach_level":
      return context.player.level >= condition.level;
    case "unique_champions_with_any_trait":
      return uniqueFieldedWithTraits(context, condition.traitIds).length >= condition.count;
    case "unique_star_levels_with_any_trait":
      return uniqueStarLevels(context, condition.traitIds) >= condition.count;
    case "field_star":
      return fieldedUnits(context.player).some((unit) => {
        if (unit.starLevel < condition.minStar) {
          return false;
        }
        if (condition.championId !== undefined && unit.championId !== condition.championId) {
          return false;
        }
        if (condition.traitId === undefined) {
          return true;
        }
        const champion = context.champions.find((entry) => entry.id === unit.championId);
        return champion?.traitIds.some((traitId) => traitId === condition.traitId) === true;
      });
    case "win_streak":
      return context.player.streak.kind === "win" && context.player.streak.length >= condition.length;
    case "loss_streak_at_level":
      return (
        context.player.level >= condition.level &&
        context.player.streak.kind === "loss" &&
        context.player.streak.length >= condition.length
      );
    case "rerolls_in_planning":
      return context.progression.planningRerolls >= condition.count;
    case "player_damage_while_fielding_trait":
      return (
        (context.progression.counters[`damage_with_${condition.traitId}`] ?? 0) >= condition.damage
      );
    case "gold_at_end_of_combat":
      return (
        context.player.level >= condition.minLevel &&
        (context.progression.counters.gold_at_end_of_combat ?? 0) >= condition.gold
      );
    case "interest_while_fielding_trait":
      return (context.progression.counters[`interest_with_${condition.traitId}`] ?? 0) >= condition.interest;
    case "front_row_champion_count": {
      if (context.player.level < condition.minLevel) {
        return false;
      }
      const front = fieldedUnits(context.player).filter(
        (unit) => unit.hex !== null && unit.hex.r <= 1,
      ).length;
      return front <= condition.maxCount;
    }
    case "unique_non_unique_traits":
      return (
        context.player.level >= condition.minLevel &&
        uniqueNonUniqueTraits(context) >= condition.count
      );
    case "quest_complete":
      return context.player.unlockProgress.questFlags[`quest:${condition.questId}:complete`] === true;
  }
}

export function unlocksReady(
  quests: readonly UnlockQuestDefinition[],
  context: UnlockEvaluationContext,
): UnlockQuestDefinition[] {
  const already = new Set<string>(context.player.unlockProgress.unlockedChampionIds);
  const packIds = new Set<string>(context.champions.map((champion) => champion.id));
  return quests.filter((quest) => {
    if (!packIds.has(quest.championId) || already.has(quest.championId)) {
      return false;
    }
    const champion = context.champions.find((entry) => entry.id === quest.championId);
    if (champion === undefined || !champion.unlockable) {
      return false;
    }
    return conditionMet(quest.condition, context);
  });
}

export function counterValue(progression: PlayerProgressionState, counterId: string): number {
  return progression.counters[counterId] ?? 0;
}

export function withCounter(
  progression: PlayerProgressionState,
  counterId: string,
  delta: number,
): PlayerProgressionState {
  return {
    ...progression,
    counters: {
      ...progression.counters,
      [counterId]: (progression.counters[counterId] ?? 0) + delta,
    },
  };
}

export function withSetCounter(
  progression: PlayerProgressionState,
  counterId: string,
  value: number,
): PlayerProgressionState {
  return {
    ...progression,
    counters: {
      ...progression.counters,
      [counterId]: value,
    },
  };
}

export { fieldsTrait };
