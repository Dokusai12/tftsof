import {
  CINDERWELL_ECONOMY_TABLES,
  SHOP_ODDS_COSTS,
  type EconomyTables,
  type ShopOddsCost,
  type ShopOddsPercents,
} from "../tables/economy-tables.js";

export interface NormalizedOdds {
  readonly level: number;
  readonly probabilities: Readonly<Record<ShopOddsCost, number>>;
}

export function lookupShopOddsPercents(
  level: number,
  tables: EconomyTables = CINDERWELL_ECONOMY_TABLES,
): ShopOddsPercents {
  const row = tables.shopOddsByLevel.value[level];
  if (row === undefined) {
    throw new Error(`No labelled shop odds exist for level ${String(level)}.`);
  }
  return row;
}

export function normalizeShopOdds(
  level: number,
  tables: EconomyTables = CINDERWELL_ECONOMY_TABLES,
): NormalizedOdds {
  const percents = lookupShopOddsPercents(level, tables);
  let total = 0;
  for (const cost of SHOP_ODDS_COSTS) {
    const weight = percents[cost];
    if (!Number.isFinite(weight) || weight < 0) {
      throw new Error(`Shop odds for level ${String(level)} cost ${String(cost)} are invalid.`);
    }
    total += weight;
  }
  if (total <= 0) {
    throw new Error(`Shop odds for level ${String(level)} sum to zero.`);
  }

  const probabilities = {
    1: percents[1] / total,
    2: percents[2] / total,
    3: percents[3] / total,
    4: percents[4] / total,
    5: percents[5] / total,
  } as const;

  return { level, probabilities };
}

export function assertNormalizedOdds(odds: NormalizedOdds, epsilon = 1e-12): void {
  let total = 0;
  for (const cost of SHOP_ODDS_COSTS) {
    const probability = odds.probabilities[cost];
    if (probability < 0) {
      throw new Error("Normalized shop odds cannot be negative.");
    }
    total += probability;
  }
  if (Math.abs(total - 1) > epsilon) {
    throw new Error(`Normalized shop odds for level ${String(odds.level)} sum to ${String(total)}.`);
  }
}

export function rollShopCost(
  level: number,
  nextFloat: () => number,
  tables: EconomyTables = CINDERWELL_ECONOMY_TABLES,
): ShopOddsCost {
  const odds = normalizeShopOdds(level, tables);
  assertNormalizedOdds(odds);
  const sample = nextFloat();
  let cumulative = 0;
  for (const cost of SHOP_ODDS_COSTS) {
    cumulative += odds.probabilities[cost];
    if (sample < cumulative) {
      return cost;
    }
  }
  return 5;
}
