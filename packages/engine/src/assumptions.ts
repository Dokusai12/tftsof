/**
 * Cinderwell match-engine numerical placeholders.
 *
 * Every value in this file is a labelled assumption. None of these numbers
 * are official Set 19 or patch 19.2 rules. Repository `docs/MECHANICS.md`
 * still treats numerical rules as unfrozen. Project research records which
 * related figures are verified, partially verified, unverified, or assumed.
 *
 * The engine uses these placeholders so match lifecycle, shops, boards, and
 * termination can run before economy tables and combat simulation land.
 * Later packages must replace them with sourced tables rather than treating
 * this file as authority.
 */

export const ASSUMPTION_STATUS = "labelled_assumption" as const;

export const MATCH_ASSUMPTIONS = {
  status: ASSUMPTION_STATUS,
  notes:
    "Temporary Cinderwell engine placeholders. Not official Set 19 or patch 19.2 rules.",
  playerCount: 8,
  startingHealth: 100,
  /**
   * Labelled integration assumption. Research did not find a starting-gold
   * value. 4 gold lets a player buy one fixture champion even if the first
   * shop includes a 3-cost offer after early XP. This is not an official
   * Set 19 or patch 19.2 rule.
   */
  startingGold: 4,
  startingLevel: 1,
  startingExperience: 0,
  shopOfferCount: 5,
  benchSlotCount: 9,
  boardColumns: 7,
  deploymentRowsPerPlayer: 4,
  maxLevel: 10,
  buyExperienceGold: 4,
  buyExperienceAmount: 4,
  interestGoldPerTen: 1,
  interestCap: 5,
  pvpWinGold: 1,
  maxRounds: 80,
  maxRoundsStatus: "labelled_assumption",
  maxRoundsNotes:
    "Safety cap so a match cannot run forever. Last resort only. A finished match ends when one player remains.",
} as const;

/** XP required to leave the given level. Index is current level. */
export const EXPERIENCE_TO_NEXT_LEVEL: readonly number[] = [
  0, // unused index 0
  2, // 1 -> 2, conflicting sources; assumption
  2, // 2 -> 3
  6,
  10,
  20,
  36,
  60,
  68,
  68,
  0, // level 10 cap in this engine; level 11 XP is unpublished
];

export const PASSIVE_EXPERIENCE_PER_ROUND = 2;

export interface IncomeAssumption {
  readonly baseGold: number;
}

/**
 * Base income by round index. Round 0 is stage label 1-1.
 * Figures after 1-1 follow partially verified Set 19 tables and remain
 * assumptions for Cinderwell until the economy package owns the freeze.
 */
export function assumedBaseIncome(roundIndex: number): number {
  if (roundIndex <= 0) {
    return 0; // 1-1 base income was not stated in opened sources
  }
  if (roundIndex === 1 || roundIndex === 2) {
    return 2;
  }
  if (roundIndex === 3) {
    return 3;
  }
  if (roundIndex === 4) {
    return 4;
  }
  return 5;
}

export function assumedStreakGold(streakLength: number): number {
  if (streakLength >= 6) {
    return 3;
  }
  if (streakLength === 5) {
    return 2;
  }
  if (streakLength >= 2) {
    return 1;
  }
  return 0;
}

export function assumedInterest(gold: number): number {
  const stacks = Math.floor(Math.max(0, gold) / 10);
  return Math.min(MATCH_ASSUMPTIONS.interestCap, stacks * MATCH_ASSUMPTIONS.interestGoldPerTen);
}

export function assumedBoardCapacity(level: number): number {
  return Math.max(1, Math.min(level, MATCH_ASSUMPTIONS.maxLevel));
}

export function assumedSellValue(starLevel: number, cost: number | null): number {
  if (cost === null) {
    return 0;
  }
  if (starLevel <= 1) {
    return cost;
  }
  const copies = starLevel === 2 ? 3 : 9;
  const raw = cost * copies;
  return cost === 1 ? raw : Math.max(0, raw - 1);
}
