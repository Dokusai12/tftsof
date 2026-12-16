import type { ChampionDefinition } from "@cinderwell/content";
import type {
  ChampionId,
  PlayerState,
  SharedPoolState,
  ShopOffer,
  ShopState,
  UnitInstance,
  UnitInstanceId,
} from "@cinderwell/protocol";
import { unitInstanceIdSchema } from "@cinderwell/protocol";

import { computeBuyCost, computeSellValue, copiesForStarLevel, spendGold } from "../gold/gold.js";
import {
  remainingCopies,
  returnPlayerUnitsToPool,
  returnPoolCopies,
  returnShopReservations,
  takePoolCopies,
} from "../pools/shared-pool.js";
import { createSeededRng, type SeededRng } from "../random/rng.js";
import { economyFail, economyOk, type EconomyResult } from "../result.js";
import {
  CINDERWELL_ECONOMY_TABLES,
  oddsColumnForChampionCost,
  type EconomyTables,
  type ShopOddsCost,
} from "../tables/economy-tables.js";
import { combineStarUpgrades, findOwnedUnit } from "../upgrades/combine.js";
import { rollShopCost } from "./odds.js";

export interface ShopMutation {
  readonly player: PlayerState;
  readonly pool: SharedPoolState;
}

export interface SellMutation extends ShopMutation {
  readonly goldGained: number;
  readonly copiesReturned: number;
  readonly returnedItemIds: UnitInstance["itemIds"];
}

export interface ShopRollRequest {
  readonly player: PlayerState;
  readonly pool: SharedPoolState;
  readonly champions: readonly ChampionDefinition[];
  readonly tables?: EconomyTables;
  readonly seed: string;
}

function emptyOffer(slotIndex: number): ShopOffer {
  return {
    slotIndex,
    championId: null,
    cost: null,
    sold: false,
  };
}

function emptyShop(tables: EconomyTables, locked: boolean, freeRerolls: number): ShopState {
  const offers: ShopOffer[] = [];
  for (let slotIndex = 0; slotIndex < tables.shopOfferCount.value; slotIndex += 1) {
    offers.push(emptyOffer(slotIndex));
  }
  return { locked, freeRerolls, offers };
}

function championById(
  champions: readonly ChampionDefinition[],
  championId: ChampionId,
): ChampionDefinition | undefined {
  return champions.find((champion) => champion.id === championId);
}

function isChampionEligible(
  champion: ChampionDefinition,
  player: PlayerState,
): boolean {
  if (!champion.unlockable) {
    return true;
  }
  return player.unlockProgress.unlockedChampionIds.includes(champion.id);
}

function eligibleChampionsForColumn(
  champions: readonly ChampionDefinition[],
  player: PlayerState,
  pool: SharedPoolState,
  column: ShopOddsCost,
  tables: EconomyTables,
): ChampionDefinition[] {
  return champions
    .filter((champion) => oddsColumnForChampionCost(champion.cost, tables) === column)
    .filter((champion) => isChampionEligible(champion, player))
    .filter((champion) => remainingCopies(pool, champion.id) > 0)
    .sort((left, right) => left.id.localeCompare(right.id));
}

function pickWeightedChampion(
  eligible: readonly ChampionDefinition[],
  pool: SharedPoolState,
  rng: SeededRng,
): ChampionDefinition | null {
  let total = 0;
  for (const champion of eligible) {
    total += remainingCopies(pool, champion.id);
  }
  if (total <= 0) {
    return null;
  }
  let ticket = rng.nextInt(total);
  for (const champion of eligible) {
    ticket -= remainingCopies(pool, champion.id);
    if (ticket < 0) {
      return champion;
    }
  }
  return eligible[eligible.length - 1] ?? null;
}

function nextBenchSlot(player: PlayerState, benchSlotCount: number): number | null {
  const used = new Set(
    player.bench
      .map((unit) => unit.benchSlot)
      .filter((slot): slot is number => slot !== null),
  );
  for (let slot = 0; slot < benchSlotCount; slot += 1) {
    if (!used.has(slot)) {
      return slot;
    }
  }
  return null;
}

function createBoughtUnit(
  player: PlayerState,
  champion: ChampionDefinition,
  instanceId: UnitInstanceId,
  benchSlot: number,
): UnitInstance {
  return {
    instanceId,
    championId: champion.id,
    starLevel: 1,
    location: "bench",
    hex: null,
    benchSlot,
    itemIds: [],
    ownerId: player.playerId,
  };
}

export function createEmptyShop(
  player: PlayerState,
  tables: EconomyTables = CINDERWELL_ECONOMY_TABLES,
): ShopState {
  return emptyShop(tables, player.shop.locked, player.shop.freeRerolls);
}

export function rollShop(request: ShopRollRequest): EconomyResult<ShopMutation> {
  const tables = request.tables ?? CINDERWELL_ECONOMY_TABLES;
  if (!tables.shopOffersReservePoolCopies.value) {
    return economyFail("This ruleset requires shop offers to reserve pool copies.");
  }

  const returned = returnShopReservations(
    request.pool,
    request.player.shop.offers,
    request.champions,
    tables,
  );
  if (!returned.ok) {
    return returned;
  }

  const rng = createSeededRng(request.seed);
  let pool = returned.value;
  const offers: ShopOffer[] = [];

  for (let slotIndex = 0; slotIndex < tables.shopOfferCount.value; slotIndex += 1) {
    const costColumn = rollShopCost(request.player.level, () => rng.nextFloat(), tables);
    const eligible = eligibleChampionsForColumn(
      request.champions,
      request.player,
      pool,
      costColumn,
      tables,
    );
    const picked = pickWeightedChampion(eligible, pool, rng);
    if (picked === null) {
      offers.push(emptyOffer(slotIndex));
      continue;
    }
    const taken = takePoolCopies(pool, picked.id, 1);
    if (!taken.ok) {
      return taken;
    }
    pool = taken.value;
    offers.push({
      slotIndex,
      championId: picked.id,
      cost: computeBuyCost(picked.cost),
      sold: false,
    });
  }

  return economyOk({
    player: {
      ...request.player,
      shop: {
        locked: request.player.shop.locked,
        freeRerolls: request.player.shop.freeRerolls,
        offers,
      },
    },
    pool,
  });
}

export function refreshShop(request: ShopRollRequest): EconomyResult<ShopMutation> {
  if (request.player.shop.locked) {
    return economyOk({
      player: request.player,
      pool: request.pool,
    });
  }
  return rollShop(request);
}

export function rerollShop(request: ShopRollRequest): EconomyResult<ShopMutation> {
  const tables = request.tables ?? CINDERWELL_ECONOMY_TABLES;
  let player = request.player;
  if (player.shop.freeRerolls > 0) {
    player = {
      ...player,
      shop: {
        ...player.shop,
        freeRerolls: player.shop.freeRerolls - 1,
      },
    };
  } else {
    const spent = spendGold(player.gold, tables.rerollCost.value);
    if (!spent.ok) {
      return spent;
    }
    player = { ...player, gold: spent.value };
  }
  return rollShop({
    ...request,
    player,
  });
}

export function setShopLock(player: PlayerState, locked: boolean): PlayerState {
  return {
    ...player,
    shop: {
      ...player.shop,
      locked,
    },
  };
}

export function buyShopOffer(input: {
  readonly player: PlayerState;
  readonly pool: SharedPoolState;
  readonly champions: readonly ChampionDefinition[];
  readonly shopSlotIndex: number;
  readonly unitInstanceId: string;
  readonly tables?: EconomyTables;
}): EconomyResult<ShopMutation> {
  const tables = input.tables ?? CINDERWELL_ECONOMY_TABLES;
  const offer = input.player.shop.offers.find((entry) => entry.slotIndex === input.shopSlotIndex);
  if (offer === undefined) {
    return economyFail("Shop slot does not exist.");
  }
  if (offer.sold || offer.championId === null || offer.cost === null) {
    return economyFail("Shop slot is empty.");
  }

  const champion = championById(input.champions, offer.championId);
  if (champion === undefined) {
    return economyFail(`Unknown champion '${offer.championId}'.`);
  }

  const spent = spendGold(input.player.gold, offer.cost);
  if (!spent.ok) {
    return spent;
  }

  const benchSlot = nextBenchSlot(input.player, tables.benchSlotCount.value);
  const ownedCopies = [...input.player.board, ...input.player.bench].filter(
    (unit) => unit.championId === champion.id && unit.starLevel === 1,
  ).length;
  const canCombineOnBuy = ownedCopies + 1 >= tables.copiesToCombine.value;
  if (benchSlot === null && !canCombineOnBuy) {
    return economyFail("Bench is full.");
  }

  const instanceId = unitInstanceIdSchema.parse(input.unitInstanceId);
  const bought = createBoughtUnit(
    input.player,
    champion,
    instanceId,
    benchSlot ?? tables.benchSlotCount.value,
  );

  const offers = input.player.shop.offers.map((entry) =>
    entry.slotIndex === input.shopSlotIndex
      ? { slotIndex: entry.slotIndex, championId: null, cost: null, sold: true }
      : entry,
  );

  const withUnit: PlayerState = {
    ...input.player,
    gold: spent.value,
    bench: [...input.player.bench, bought],
    shop: {
      ...input.player.shop,
      offers,
    },
  };

  const combined = combineStarUpgrades(withUnit, tables).player;
  if (combined.bench.length > tables.benchSlotCount.value) {
    return economyFail("Bench is full.");
  }

  return economyOk({
    player: combined,
    pool: input.pool,
  });
}

export function sellOwnedUnit(input: {
  readonly player: PlayerState;
  readonly pool: SharedPoolState;
  readonly champions: readonly ChampionDefinition[];
  readonly unitInstanceId: UnitInstanceId;
  readonly tables?: EconomyTables;
}): EconomyResult<SellMutation> {
  const tables = input.tables ?? CINDERWELL_ECONOMY_TABLES;
  const unit = findOwnedUnit(input.player, input.unitInstanceId);
  if (unit === undefined) {
    return economyFail("Unit is not owned by this player.");
  }
  const champion = championById(input.champions, unit.championId);
  if (champion === undefined) {
    return economyFail(`Unknown champion '${unit.championId}'.`);
  }

  const copiesReturned = copiesForStarLevel(unit.starLevel);
  const goldGained = computeSellValue(champion.cost, unit.starLevel, tables);
  const returned = returnPoolCopies(
    input.pool,
    unit.championId,
    copiesReturned,
    input.champions,
    tables,
  );
  if (!returned.ok) {
    return returned;
  }

  return economyOk({
    player: {
      ...input.player,
      gold: input.player.gold + goldGained,
      board: input.player.board.filter((entry) => entry.instanceId !== unit.instanceId),
      bench: input.player.bench.filter((entry) => entry.instanceId !== unit.instanceId),
    },
    pool: returned.value,
    goldGained,
    copiesReturned,
    returnedItemIds: unit.itemIds,
  });
}

export function releaseEliminatedPlayer(input: {
  readonly player: PlayerState;
  readonly pool: SharedPoolState;
  readonly champions: readonly ChampionDefinition[];
  readonly tables?: EconomyTables;
}): EconomyResult<ShopMutation> {
  const tables = input.tables ?? CINDERWELL_ECONOMY_TABLES;
  const afterShop = returnShopReservations(
    input.pool,
    input.player.shop.offers,
    input.champions,
    tables,
  );
  if (!afterShop.ok) {
    return afterShop;
  }
  const afterUnits = returnPlayerUnitsToPool(afterShop.value, input.player, input.champions, tables);
  if (!afterUnits.ok) {
    return afterUnits;
  }

  return economyOk({
    player: {
      ...input.player,
      eliminated: true,
      board: [],
      bench: [],
      shop: emptyShop(tables, false, 0),
    },
    pool: afterUnits.value,
  });
}

export function grantFreeRerolls(player: PlayerState, amount: number): EconomyResult<PlayerState> {
  if (!Number.isInteger(amount) || amount < 0) {
    return economyFail("Free reroll grant must be a non-negative integer.");
  }
  return economyOk({
    ...player,
    shop: {
      ...player.shop,
      freeRerolls: player.shop.freeRerolls + amount,
    },
  });
}
