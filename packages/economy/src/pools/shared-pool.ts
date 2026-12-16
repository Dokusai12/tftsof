import type { ChampionDefinition } from "@cinderwell/content";
import type {
  ChampionId,
  PlayerState,
  SharedPoolEntry,
  SharedPoolState,
  ShopOffer,
  UnitInstance,
} from "@cinderwell/protocol";

import { copiesForStarLevel } from "../gold/gold.js";
import { economyFail, economyOk, type EconomyResult } from "../result.js";
import {
  CINDERWELL_ECONOMY_TABLES,
  copiesForChampionCost,
  type EconomyTables,
} from "../tables/economy-tables.js";

export interface PoolConservationReport {
  readonly conserved: boolean;
  readonly totals: Readonly<Record<string, number>>;
  readonly remaining: Readonly<Record<string, number>>;
  readonly reserved: Readonly<Record<string, number>>;
  readonly owned: Readonly<Record<string, number>>;
  readonly issues: readonly string[];
}

function compareChampionIds(left: ChampionId, right: ChampionId): number {
  return left.localeCompare(right);
}

export function createSharedPool(
  champions: readonly ChampionDefinition[],
  tables: EconomyTables = CINDERWELL_ECONOMY_TABLES,
): SharedPoolState {
  const seen = new Set<string>();
  const entries: SharedPoolEntry[] = [];
  for (const champion of champions) {
    if (seen.has(champion.id)) {
      throw new Error(`Duplicate champion id '${champion.id}' in pool creation.`);
    }
    seen.add(champion.id);
    entries.push({
      championId: champion.id,
      remaining: copiesForChampionCost(champion.cost, tables),
    });
  }
  entries.sort((left, right) => compareChampionIds(left.championId, right.championId));
  return { entries };
}

export function remainingCopies(pool: SharedPoolState, championId: ChampionId): number {
  return pool.entries.find((entry) => entry.championId === championId)?.remaining ?? 0;
}

function replaceRemaining(
  pool: SharedPoolState,
  championId: ChampionId,
  remaining: number,
): SharedPoolState {
  if (!Number.isInteger(remaining) || remaining < 0) {
    throw new Error("Pool remaining copies cannot be negative.");
  }
  let found = false;
  const entries = pool.entries.map((entry) => {
    if (entry.championId !== championId) {
      return entry;
    }
    found = true;
    return { championId, remaining };
  });
  if (!found) {
    throw new Error(`Champion '${championId}' is not in the shared pool.`);
  }
  return { entries };
}

export function takePoolCopies(
  pool: SharedPoolState,
  championId: ChampionId,
  count: number,
): EconomyResult<SharedPoolState> {
  if (!Number.isInteger(count) || count <= 0) {
    return economyFail("Taken pool copies must be a positive integer.");
  }
  const remaining = remainingCopies(pool, championId);
  if (remaining < count) {
    return economyFail(`Shared pool does not have ${String(count)} remaining copies of '${championId}'.`);
  }
  return economyOk(replaceRemaining(pool, championId, remaining - count));
}

export function returnPoolCopies(
  pool: SharedPoolState,
  championId: ChampionId,
  count: number,
  champions: readonly ChampionDefinition[],
  tables: EconomyTables = CINDERWELL_ECONOMY_TABLES,
): EconomyResult<SharedPoolState> {
  if (!Number.isInteger(count) || count <= 0) {
    return economyFail("Returned pool copies must be a positive integer.");
  }
  const champion = champions.find((entry) => entry.id === championId);
  if (champion === undefined) {
    return economyFail(`Unknown champion '${championId}'.`);
  }
  const maxCopies = copiesForChampionCost(champion.cost, tables);
  const remaining = remainingCopies(pool, championId);
  if (remaining + count > maxCopies) {
    return economyFail(`Returning copies of '${championId}' would exceed the labelled pool size.`);
  }
  return economyOk(replaceRemaining(pool, championId, remaining + count));
}

export function reservedCopiesFromShop(offers: readonly ShopOffer[]): ReadonlyMap<string, number> {
  const reserved = new Map<string, number>();
  for (const offer of offers) {
    if (offer.sold || offer.championId === null) {
      continue;
    }
    reserved.set(offer.championId, (reserved.get(offer.championId) ?? 0) + 1);
  }
  return reserved;
}

export function ownedCopiesFromUnits(units: readonly UnitInstance[]): ReadonlyMap<string, number> {
  const owned = new Map<string, number>();
  for (const unit of units) {
    owned.set(unit.championId, (owned.get(unit.championId) ?? 0) + copiesForStarLevel(unit.starLevel));
  }
  return owned;
}

export function ownedCopiesFromPlayer(player: PlayerState): ReadonlyMap<string, number> {
  return ownedCopiesFromUnits([...player.board, ...player.bench]);
}

function addCounts(target: Map<string, number>, source: ReadonlyMap<string, number>): void {
  for (const [championId, count] of source) {
    target.set(championId, (target.get(championId) ?? 0) + count);
  }
}

export function auditPoolConservation(input: {
  readonly pool: SharedPoolState;
  readonly players: readonly PlayerState[];
  readonly champions: readonly ChampionDefinition[];
  readonly tables?: EconomyTables;
}): PoolConservationReport {
  const tables = input.tables ?? CINDERWELL_ECONOMY_TABLES;
  const remaining = new Map<string, number>();
  const reserved = new Map<string, number>();
  const owned = new Map<string, number>();
  const totals: Record<string, number> = {};
  const issues: string[] = [];

  for (const champion of input.champions) {
    totals[champion.id] = copiesForChampionCost(champion.cost, tables);
    remaining.set(champion.id, 0);
    reserved.set(champion.id, 0);
    owned.set(champion.id, 0);
  }

  for (const entry of input.pool.entries) {
    if (!remaining.has(entry.championId)) {
      issues.push(`Pool contains unknown champion '${entry.championId}'.`);
      continue;
    }
    if (entry.remaining < 0) {
      issues.push(`Pool remaining for '${entry.championId}' is negative.`);
    }
    remaining.set(entry.championId, entry.remaining);
  }

  for (const player of input.players) {
    addCounts(owned, ownedCopiesFromPlayer(player));
    addCounts(reserved, reservedCopiesFromShop(player.shop.offers));
  }

  const remainingRecord: Record<string, number> = {};
  const reservedRecord: Record<string, number> = {};
  const ownedRecord: Record<string, number> = {};

  for (const champion of input.champions) {
    const remainingCount = remaining.get(champion.id) ?? 0;
    const reservedCount = reserved.get(champion.id) ?? 0;
    const ownedCount = owned.get(champion.id) ?? 0;
    remainingRecord[champion.id] = remainingCount;
    reservedRecord[champion.id] = reservedCount;
    ownedRecord[champion.id] = ownedCount;
    const accounted = remainingCount + reservedCount + ownedCount;
    const expected = totals[champion.id] ?? 0;
    if (accounted !== expected) {
      issues.push(
        `Champion '${champion.id}' accounts for ${String(accounted)} copies, expected ${String(expected)}.`,
      );
    }
  }

  return {
    conserved: issues.length === 0,
    totals,
    remaining: remainingRecord,
    reserved: reservedRecord,
    owned: ownedRecord,
    issues,
  };
}

export function returnShopReservations(
  pool: SharedPoolState,
  offers: readonly ShopOffer[],
  champions: readonly ChampionDefinition[],
  tables: EconomyTables = CINDERWELL_ECONOMY_TABLES,
): EconomyResult<SharedPoolState> {
  let nextPool = pool;
  for (const offer of offers) {
    if (offer.sold || offer.championId === null) {
      continue;
    }
    const returned = returnPoolCopies(nextPool, offer.championId, 1, champions, tables);
    if (!returned.ok) {
      return returned;
    }
    nextPool = returned.value;
  }
  return economyOk(nextPool);
}

export function returnPlayerUnitsToPool(
  pool: SharedPoolState,
  player: PlayerState,
  champions: readonly ChampionDefinition[],
  tables: EconomyTables = CINDERWELL_ECONOMY_TABLES,
): EconomyResult<SharedPoolState> {
  let nextPool = pool;
  for (const unit of [...player.board, ...player.bench]) {
    const returned = returnPoolCopies(
      nextPool,
      unit.championId,
      copiesForStarLevel(unit.starLevel),
      champions,
      tables,
    );
    if (!returned.ok) {
      return returned;
    }
    nextPool = returned.value;
  }
  return economyOk(nextPool);
}
