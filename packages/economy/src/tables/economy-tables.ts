import { labelled, type LabelledValue } from "./verification.js";

/**
 * Cinderwell economy tables for the Set 19 / patch 19.2 mechanical reference.
 *
 * These figures are NOT official patch 19.2 rules. Official 19.1 and 19.2 pages
 * opened for this project did not restate starting gold, shop odds, or pool
 * sizes. Community tables are used only as labelled partially verified or
 * unverified values. See TABLES.md in this package.
 */

export const ECONOMY_TABLES_VERSION = "cinderwell-economy-19.2-reference-labelled" as const;

export const SHOP_ODDS_COSTS = [1, 2, 3, 4, 5] as const;
export type ShopOddsCost = (typeof SHOP_ODDS_COSTS)[number];

export interface ShopOddsPercents {
  readonly 1: number;
  readonly 2: number;
  readonly 3: number;
  readonly 4: number;
  readonly 5: number;
}

export interface EconomyTables {
  readonly version: typeof ECONOMY_TABLES_VERSION;
  readonly disclaimer: string;
  readonly shopOfferCount: LabelledValue<number>;
  readonly benchSlotCount: LabelledValue<number>;
  readonly shopOddsByLevel: LabelledValue<Readonly<Record<number, ShopOddsPercents>>>;
  readonly copiesByCost: LabelledValue<Readonly<Record<number, number>>>;
  readonly legendaryCopies: LabelledValue<number>;
  readonly legendaryOddsColumn: LabelledValue<number>;
  readonly shopOffersAreOneStar: LabelledValue<boolean>;
  readonly shopOffersReservePoolCopies: LabelledValue<boolean>;
  readonly emptyTierLeavesEmptySlot: LabelledValue<boolean>;
  readonly championPickWeightedByRemainingCopies: LabelledValue<boolean>;
  readonly rerollCost: LabelledValue<number>;
  readonly buyExperienceGold: LabelledValue<number>;
  readonly buyExperienceAmount: LabelledValue<number>;
  readonly passiveExperiencePerRound: LabelledValue<number>;
  readonly experienceToReachLevel: LabelledValue<Readonly<Record<number, number | null>>>;
  readonly copiesToCombine: LabelledValue<number>;
  readonly maxStandardStarLevel: LabelledValue<number>;
  readonly interestGoldPerStep: LabelledValue<number>;
  readonly interestCap: LabelledValue<number>;
  readonly interestComputedBeforePassiveIncome: LabelledValue<boolean | null>;
  readonly pvpWinGold: LabelledValue<number>;
  readonly pvpLossGold: LabelledValue<number>;
  readonly streakGoldByLength: LabelledValue<readonly { readonly minLength: number; readonly gold: number }[]>;
  readonly passiveIncomeByStageRound: LabelledValue<Readonly<Record<string, number>>>;
  readonly passiveIncomeFromStageRound: LabelledValue<{ readonly stage: number; readonly round: number; readonly gold: number }>;
  readonly startingGold: LabelledValue<number | null>;
  readonly sellUpgradedPenaltyGold: LabelledValue<number>;
  readonly sellPenaltyExemptCost: LabelledValue<number>;
  readonly unlockableCopiesExistBeforeUnlock: LabelledValue<boolean>;
}

const TABLE_SOURCE =
  "Set 19 community tables (TFT Flow, TFTIQ, NoxuTFT, TFTClimb) cross-checked in docs/mechanics.md; not restated on official 19.2 pages";

export const CINDERWELL_ECONOMY_TABLES: EconomyTables = {
  version: ECONOMY_TABLES_VERSION,
  disclaimer:
    "Labelled reference figures for Cinderwell. Not official Teamfight Tactics patch 19.2 rules. Official pages did not restate starting gold, shop odds, or pool sizes.",
  shopOfferCount: labelled(
    5,
    "partially_verified",
    "Wiki champion store; NoxuTFT shop-odds page",
    "community / Set 19 tables",
    "Official 19.2 notes do not restate the five-slot shop.",
  ),
  benchSlotCount: labelled(
    9,
    "partially_verified",
    "Wiki arena page",
    "community",
    "Used only as a buy-placement capacity hook.",
  ),
  shopOddsByLevel: labelled(
    {
      1: { 1: 100, 2: 0, 3: 0, 4: 0, 5: 0 },
      2: { 1: 100, 2: 0, 3: 0, 4: 0, 5: 0 },
      3: { 1: 75, 2: 25, 3: 0, 4: 0, 5: 0 },
      4: { 1: 55, 2: 30, 3: 15, 4: 0, 5: 0 },
      5: { 1: 45, 2: 33, 3: 20, 4: 2, 5: 0 },
      6: { 1: 30, 2: 40, 3: 25, 4: 5, 5: 0 },
      7: { 1: 16, 2: 30, 3: 43, 4: 10, 5: 1 },
      8: { 1: 15, 2: 20, 3: 32, 4: 30, 5: 3 },
      9: { 1: 10, 2: 17, 3: 25, 4: 33, 5: 15 },
      10: { 1: 5, 2: 10, 3: 20, 4: 40, 5: 25 },
      11: { 1: 1, 2: 2, 3: 12, 4: 50, 5: 35 },
    },
    "partially_verified",
    TABLE_SOURCE,
    "tables labelled 19.1 / Set 19",
    "Official notes do not publish this odds table. Wiki level 7 row 19/30/40/10/1 is rejected as stale. Level 11 wiki label 'set 6 only' conflicts with Set 19 tables; the Set 19 table row is used and remains unverified as a 19.2 official figure.",
  ),
  copiesByCost: labelled(
    { 1: 30, 2: 25, 3: 18, 4: 10, 5: 9 },
    "partially_verified",
    TABLE_SOURCE,
    "tables / wiki",
    "Official 19.2 notes do not restate 1- through 5-cost pool sizes.",
  ),
  legendaryCopies: labelled(
    9,
    "verified",
    "Patch 19.1 unlock rules: units above 5 gold count as Legendary and share the Legendary pool size of 9",
    "19.1",
    "Applies to costs above 5, including 7-cost champions.",
  ),
  legendaryOddsColumn: labelled(
    5,
    "partially_verified",
    "NoxuTFT: unlocked 7-costs roll in the 5-cost column",
    "tables",
    "Official 19.1 notes say units above 5 gold count as Legendary but do not name the odds column.",
  ),
  shopOffersAreOneStar: labelled(
    true,
    "partially_verified",
    "Wiki champion page; secondary guides",
    "community",
    "Starry Night-style shop upgrades are content modifiers, not this default table.",
  ),
  shopOffersReservePoolCopies: labelled(
    true,
    "unverified",
    "Historical Riot 16.1 notes as reported by SenseOS; NoxuTFT states bought copies leave the pool. Set 19 official notes opened here did not restate shop reservation.",
    "historical / community",
    "Cinderwell reserves a copy while it is an unsold shop offer and returns it on refresh, matching the researched reservation rule. Patch 19.2 did not restate it.",
  ),
  emptyTierLeavesEmptySlot: labelled(
    true,
    "unverified",
    "Player observations; not stated in Set 19 official notes or the opened community tables",
    "community observation",
    "If the rolled cost has no remaining eligible copies, the slot stays empty. Cost odds are not redistributed.",
  ),
  championPickWeightedByRemainingCopies: labelled(
    true,
    "partially_verified",
    "NoxuTFT specific-champion odds example uses remaining copies of that cost in the pool",
    "tables",
    "A champion is drawn from remaining eligible copies of the rolled cost.",
  ),
  rerollCost: labelled(2, "partially_verified", "NoxuTFT; wiki champion page", "community / tables", "Paid reroll cost."),
  buyExperienceGold: labelled(4, "partially_verified", "NoxuTFT; TFTClimb; wiki", "tables / community", "Gold spent per buy-XP action."),
  buyExperienceAmount: labelled(4, "partially_verified", "NoxuTFT; TFTClimb; wiki", "tables / community", "XP granted per buy-XP action."),
  passiveExperiencePerRound: labelled(
    2,
    "partially_verified",
    "NoxuTFT; TFTClimb; wiki experience; OP.GG",
    "tables / community",
    "Granted by the experience hook; the match engine decides when a round ends.",
  ),
  experienceToReachLevel: labelled(
    {
      2: 0,
      3: 2,
      4: 6,
      5: 10,
      6: 20,
      7: 36,
      8: 60,
      9: 68,
      10: 68,
      11: null,
    },
    "unverified",
    "Level 2 conflict: TFT Flow says 2 XP; wiki, OP.GG, and NoxuTFT say level 2 is free / 0 XP. Levels 3-7 and 8-10 are partially verified tables. Level 7 to 8 = 60 is verified in patch 19.1. Level 11 XP is unpublished.",
    "mixed",
    "Cinderwell uses 0 XP to reach level 2 as a labelled unverified majority-table choice. Level 11 remains unavailable.",
  ),
  copiesToCombine: labelled(3, "partially_verified", "Wiki champion page; NoxuTFT", "community", "Three copies of the same star level combine."),
  maxStandardStarLevel: labelled(
    3,
    "partially_verified",
    "Wiki; NoxuTFT. 4-star K/DA ascension is unverified and is not implemented here.",
    "community",
    "Default combine cap.",
  ),
  interestGoldPerStep: labelled(10, "partially_verified", "TFTIQ; NoxuTFT", "tables", "+1 gold per 10 gold held."),
  interestCap: labelled(5, "partially_verified", "TFTIQ; NoxuTFT", "tables", "Interest maximum +5 at 50+ gold."),
  interestComputedBeforePassiveIncome: labelled(
    null,
    "unverified",
    "Wiki gold page says interest is calculated before passive income. Set 19 tables do not state timing.",
    "community",
    "Hooks compute interest from the gold passed in. Callers choose timing.",
  ),
  pvpWinGold: labelled(1, "partially_verified", "TFTIQ; NoxuTFT", "tables", "Added after a PvP win."),
  pvpLossGold: labelled(
    0,
    "partially_verified",
    "OP.GG gold guide labelled Set 19. TFTIQ table does not show a loss row.",
    "secondary",
    "PvP loss adds no win gold.",
  ),
  streakGoldByLength: labelled(
    [
      { minLength: 6, gold: 3 },
      { minLength: 5, gold: 2 },
      { minLength: 2, gold: 1 },
    ],
    "partially_verified",
    "TFTIQ; NoxuTFT; OP.GG Set 19 guide",
    "tables",
    "Win and loss streaks use the same table. Wiki streak start at 3-4 is treated as stale. PvE streak gold was not stated.",
  ),
  passiveIncomeByStageRound: labelled(
    {
      "1-2": 2,
      "1-3": 2,
      "1-4": 3,
      "2-1": 4,
    },
    "partially_verified",
    "TFTIQ gold income; NoxuTFT shop-odds page",
    "tables labelled 19.1 / Set 19",
    "Round 1-1 base income is not in the opened tables.",
  ),
  passiveIncomeFromStageRound: labelled(
    { stage: 2, round: 2, gold: 5 },
    "partially_verified",
    "TFTIQ; NoxuTFT: 2-2 onward +5",
    "tables",
    "Applies to later stage-round labels after 2-1.",
  ),
  startingGold: labelled(
    null,
    "unavailable",
    "No opened official or table page stated starting gold",
    "—",
    "Cinderwell does not invent a starting gold value.",
  ),
  sellUpgradedPenaltyGold: labelled(
    1,
    "partially_verified",
    "Wiki champion page: 2-star or higher returns 1 gold below net value, unless the champion is tier 1",
    "community",
    "1-star sells return full cost.",
  ),
  sellPenaltyExemptCost: labelled(
    1,
    "partially_verified",
    "Wiki champion page tier-1 exception",
    "community",
    "1-cost upgraded units sell for full net copy value.",
  ),
  unlockableCopiesExistBeforeUnlock: labelled(
    true,
    "assumption",
    "Patch 19.1: unlockables use the same copy counts and share one pool after unlock. Whether locked champions occupy copies before anyone unlocks them was not stated.",
    "19.1 / assumption",
    "Copies are placed in the shared pool at creation. A player can roll an unlockable only after unlocking it.",
  ),
};

export function copiesForChampionCost(cost: number, tables: EconomyTables = CINDERWELL_ECONOMY_TABLES): number {
  if (!Number.isInteger(cost) || cost <= 0) {
    throw new Error(`Champion cost must be a positive integer, received ${String(cost)}.`);
  }
  if (cost > 5) {
    return tables.legendaryCopies.value;
  }
  const copies = tables.copiesByCost.value[cost];
  if (copies === undefined) {
    throw new Error(`No labelled pool size exists for cost ${String(cost)}.`);
  }
  return copies;
}

export function oddsColumnForChampionCost(cost: number, tables: EconomyTables = CINDERWELL_ECONOMY_TABLES): ShopOddsCost {
  if (cost >= 5) {
    return tables.legendaryOddsColumn.value as ShopOddsCost;
  }
  if (cost === 1 || cost === 2 || cost === 3 || cost === 4) {
    return cost;
  }
  throw new Error(`Champion cost ${String(cost)} has no shop odds column.`);
}
