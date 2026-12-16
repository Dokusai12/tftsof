import type { StreakState } from "@cinderwell/protocol";

import { economyFail, economyOk, type EconomyResult } from "../result.js";
import {
  CINDERWELL_ECONOMY_TABLES,
  type EconomyTables,
} from "../tables/economy-tables.js";

export interface IncomeBreakdown {
  readonly passive: number | null;
  readonly interest: number;
  readonly winGold: number;
  readonly streakGold: number;
  readonly totalKnown: number;
  readonly missingPassiveIncome: boolean;
}

export interface InterestModifiers {
  readonly cap?: number;
  readonly goldPerStep?: number;
  readonly disabled?: boolean;
}

function assertNonNegativeInteger(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`${label} must be a non-negative integer.`);
  }
}

export function spendGold(gold: number, amount: number): EconomyResult<number> {
  assertNonNegativeInteger(gold, "Gold");
  if (!Number.isInteger(amount) || amount < 0) {
    return economyFail("Spend amount must be a non-negative integer.");
  }
  if (gold < amount) {
    return economyFail("Insufficient gold.");
  }
  const remaining = gold - amount;
  if (remaining < 0) {
    return economyFail("Gold cannot go negative.");
  }
  return economyOk(remaining);
}

export function grantGold(gold: number, amount: number): EconomyResult<number> {
  assertNonNegativeInteger(gold, "Gold");
  if (!Number.isInteger(amount) || amount < 0) {
    return economyFail("Granted gold must be a non-negative integer.");
  }
  return economyOk(gold + amount);
}

export function computeInterest(
  goldHeld: number,
  tables: EconomyTables = CINDERWELL_ECONOMY_TABLES,
  modifiers: InterestModifiers = {},
): number {
  assertNonNegativeInteger(goldHeld, "Gold held");
  if (modifiers.disabled === true) {
    return 0;
  }
  const goldPerStep = modifiers.goldPerStep ?? tables.interestGoldPerStep.value;
  const cap = modifiers.cap ?? tables.interestCap.value;
  if (!Number.isInteger(goldPerStep) || goldPerStep <= 0) {
    throw new Error("Interest step must be a positive integer.");
  }
  if (!Number.isInteger(cap) || cap < 0) {
    throw new Error("Interest cap must be a non-negative integer.");
  }
  return Math.min(cap, Math.floor(goldHeld / goldPerStep));
}

export function lookupPassiveIncome(
  stageLabel: string,
  tables: EconomyTables = CINDERWELL_ECONOMY_TABLES,
): number | null {
  const explicit = tables.passiveIncomeByStageRound.value[stageLabel];
  if (explicit !== undefined) {
    return explicit;
  }
  const parsed = parseStageRound(stageLabel);
  if (parsed === null) {
    return null;
  }
  const onward = tables.passiveIncomeFromStageRound.value;
  if (parsed.stage > onward.stage || (parsed.stage === onward.stage && parsed.round >= onward.round)) {
    return onward.gold;
  }
  return null;
}

export function parseStageRound(stageLabel: string): { readonly stage: number; readonly round: number } | null {
  const match = /^(\d+)-(\d+)$/.exec(stageLabel);
  if (match === null) {
    return null;
  }
  const stage = Number(match[1]);
  const round = Number(match[2]);
  if (!Number.isInteger(stage) || !Number.isInteger(round) || stage <= 0 || round <= 0) {
    return null;
  }
  return { stage, round };
}

export function computeStreakGold(
  streak: StreakState,
  tables: EconomyTables = CINDERWELL_ECONOMY_TABLES,
): number {
  if (streak.kind === "none" || streak.length < 2) {
    return 0;
  }
  for (const row of tables.streakGoldByLength.value) {
    if (streak.length >= row.minLength) {
      return row.gold;
    }
  }
  return 0;
}

export function computeWinGold(
  outcome: "win" | "loss" | "draw" | "pve" | "ghost",
  tables: EconomyTables = CINDERWELL_ECONOMY_TABLES,
): number {
  if (outcome === "win") {
    return tables.pvpWinGold.value;
  }
  if (outcome === "loss") {
    return tables.pvpLossGold.value;
  }
  return 0;
}

export function computeRoundIncome(input: {
  readonly goldHeld: number;
  readonly stageLabel: string;
  readonly outcome: "win" | "loss" | "draw" | "pve" | "ghost";
  readonly streak: StreakState;
  readonly tables?: EconomyTables;
  readonly interestModifiers?: InterestModifiers;
}): IncomeBreakdown {
  const tables = input.tables ?? CINDERWELL_ECONOMY_TABLES;
  const passive = lookupPassiveIncome(input.stageLabel, tables);
  const interest = computeInterest(input.goldHeld, tables, input.interestModifiers ?? {});
  const winGold = computeWinGold(input.outcome, tables);
  const streakGold = computeStreakGold(input.streak, tables);
  const totalKnown = (passive ?? 0) + interest + winGold + streakGold;
  return {
    passive,
    interest,
    winGold,
    streakGold,
    totalKnown,
    missingPassiveIncome: passive === null,
  };
}

export function copiesForStarLevel(starLevel: number): number {
  if (!Number.isInteger(starLevel) || starLevel < 1) {
    throw new Error("Star level must be a positive integer.");
  }
  return 3 ** (starLevel - 1);
}

export function computeSellValue(
  cost: number,
  starLevel: number,
  tables: EconomyTables = CINDERWELL_ECONOMY_TABLES,
): number {
  if (!Number.isInteger(cost) || cost <= 0) {
    throw new Error("Sell cost must be a positive integer.");
  }
  const copies = copiesForStarLevel(starLevel);
  if (starLevel === 1) {
    return cost;
  }
  const net = copies * cost;
  if (cost === tables.sellPenaltyExemptCost.value) {
    return net;
  }
  return net - tables.sellUpgradedPenaltyGold.value;
}

export function computeBuyCost(cost: number): number {
  if (!Number.isInteger(cost) || cost <= 0) {
    throw new Error("Buy cost must be a positive integer.");
  }
  return cost;
}
