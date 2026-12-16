import type { ChampionDefinition } from "@cinderwell/content";
import { copiesForStarLevel, countChampionCopies } from "@cinderwell/economy";
import {
  championIdSchema,
  type ChampionCombatStats,
  type MatchState,
  type PlayerState,
  type ShopOffer,
  type UnitInstance,
} from "@cinderwell/protocol";

import type { AiContentView } from "./types.js";

const STAR_HEALTH_MULTIPLIER_PERCENT = [100, 180, 324] as const;
const STAR_ATTACK_DAMAGE_MULTIPLIER_PERCENT = [100, 150, 225] as const;

function starPercent(table: readonly number[], starLevel: number): number {
  const index = Math.min(Math.max(starLevel, 1), table.length) - 1;
  return table[index] ?? 100;
}

export function lookupChampion(
  content: AiContentView | undefined,
  championId: string,
): ChampionDefinition | undefined {
  return content?.champions.find((champion) => champion.id === championId);
}

export function lookupStats(
  content: AiContentView | undefined,
  championId: string,
): ChampionCombatStats | undefined {
  return content?.combatStatsByChampionId?.[championId];
}

export function championCost(
  content: AiContentView | undefined,
  championId: string,
  fallbackCost: number | null,
): number {
  return lookupChampion(content, championId)?.cost ?? fallbackCost ?? 1;
}

export function unitPower(unit: UnitInstance, content: AiContentView | undefined): number {
  const stats = lookupStats(content, unit.championId);
  const cost = championCost(content, unit.championId, null);
  if (stats === undefined) {
    return cost * 12 * copiesForStarLevel(unit.starLevel);
  }
  const health = Math.round((stats.maxHealth * starPercent(STAR_HEALTH_MULTIPLIER_PERCENT, unit.starLevel)) / 100);
  const attack = Math.round(
    (stats.attackDamage * starPercent(STAR_ATTACK_DAMAGE_MULTIPLIER_PERCENT, unit.starLevel)) / 100,
  );
  return health / 8 + attack * 2 + stats.armor + stats.attackRange * 6 + cost * 4 + unit.itemIds.length * 10;
}

export function boardStrength(player: PlayerState, content: AiContentView | undefined): number {
  return player.board.reduce((sum, unit) => sum + unitPower(unit, content), 0);
}

export function rosterStrength(player: PlayerState, content: AiContentView | undefined): number {
  return (
    boardStrength(player, content) +
    player.bench.reduce((sum, unit) => sum + unitPower(unit, content) * 0.35, 0)
  );
}

export function lobbyAverageBoardStrength(
  match: MatchState,
  playerId: string,
  content: AiContentView | undefined,
): number {
  const opponents = match.players.filter((player) => !player.eliminated && player.playerId !== playerId);
  if (opponents.length === 0) {
    return 0;
  }
  return opponents.reduce((sum, player) => sum + boardStrength(player, content), 0) / opponents.length;
}

export function copiesOwned(player: PlayerState, championId: string): number {
  return countChampionCopies(player, championIdSchema.parse(championId));
}

export function oneStarCopies(player: PlayerState, championId: string): number {
  return [...player.board, ...player.bench].filter(
    (unit) => unit.championId === championId && unit.starLevel === 1,
  ).length;
}

export function completesUpgrade(player: PlayerState, championId: string): boolean {
  const units = [...player.board, ...player.bench].filter((unit) => unit.championId === championId);
  const ones = units.filter((unit) => unit.starLevel === 1).length;
  const twos = units.filter((unit) => unit.starLevel === 2).length;
  if (ones + 1 >= 3) {
    return true;
  }
  return twos >= 2 && ones + 1 >= 3;
}

export function pairProgress(player: PlayerState, championId: string): number {
  return oneStarCopies(player, championId);
}

export function remainingPoolCopies(match: MatchState, championId: string): number {
  return match.sharedPool.entries.find((entry) => entry.championId === championId)?.remaining ?? 0;
}

export function affordableOffers(player: PlayerState): ShopOffer[] {
  return player.shop.offers.filter(
    (offer) =>
      !offer.sold &&
      offer.championId !== null &&
      offer.cost !== null &&
      offer.cost <= player.gold,
  );
}

export function unsoldOffers(player: PlayerState): ShopOffer[] {
  return player.shop.offers.filter(
    (offer) => !offer.sold && offer.championId !== null && offer.cost !== null,
  );
}

export function attackRangeOf(unit: UnitInstance, content: AiContentView | undefined): number {
  return lookupStats(content, unit.championId)?.attackRange ?? 1;
}

export function traitScore(player: PlayerState, content: AiContentView | undefined, championId: string): number {
  const champion = lookupChampion(content, championId);
  if (champion === undefined) {
    return 0;
  }
  const uniqueByTrait = new Map<string, Set<string>>();
  for (const unit of player.board) {
    const definition = lookupChampion(content, unit.championId);
    if (definition === undefined) {
      continue;
    }
    for (const traitId of definition.traitIds) {
      const set = uniqueByTrait.get(traitId) ?? new Set<string>();
      set.add(unit.championId);
      uniqueByTrait.set(traitId, set);
    }
  }
  let score = 0;
  for (const traitId of champion.traitIds) {
    const count = (uniqueByTrait.get(traitId)?.size ?? 0) + (player.board.some((unit) => unit.championId === championId) ? 0 : 1);
    score += count;
  }
  return score;
}
