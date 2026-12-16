import { describe, expect, it } from "vitest";

import {
  buyExperience,
  buyShopOffer,
  computeInterest,
  computeRoundIncome,
  computeSellValue,
  createSharedPool,
  lookupPassiveIncome,
  rerollShop,
  rollShop,
  spendGold,
} from "../src/index.js";
import { TEST_ROSTER, makePlayer } from "./fixtures.js";

describe("gold spends", () => {
  it("rejects spends that would make gold negative and leaves gold unchanged", () => {
    expect(spendGold(0, 1)).toEqual({ ok: false, reason: "Insufficient gold." });
    expect(spendGold(2, 2)).toEqual({ ok: true, value: 0 });
    expect(spendGold(5, 2)).toEqual({ ok: true, value: 3 });
  });

  it("does not let validated shop, reroll, or XP spends drive gold below zero", () => {
    const pool = createSharedPool(TEST_ROSTER);
    const player = makePlayer("spender", { gold: 1, level: 3 });
    const rolled = rollShop({
      player,
      pool,
      champions: TEST_ROSTER,
      seed: "gold-seed",
    });
    expect(rolled.ok).toBe(true);
    if (!rolled.ok) {
      return;
    }

    const filled = rolled.value.player.shop.offers.find((offer) => offer.championId !== null);
    expect(filled).toBeDefined();
    if (filled === undefined || filled.cost === null) {
      return;
    }

    const brokeBuyer = { ...rolled.value.player, gold: 0 };
    const buy = buyShopOffer({
      player: brokeBuyer,
      pool: rolled.value.pool,
      champions: TEST_ROSTER,
      shopSlotIndex: filled.slotIndex,
      unitInstanceId: "unit-broke",
    });
    expect(buy.ok).toBe(false);
    expect(brokeBuyer.gold).toBe(0);

    const reroll = rerollShop({
      player: { ...rolled.value.player, gold: 1 },
      pool: rolled.value.pool,
      champions: TEST_ROSTER,
      seed: "gold-reroll",
    });
    expect(reroll.ok).toBe(false);
    expect(rolled.value.player.gold).toBeGreaterThanOrEqual(0);

    const xp = buyExperience({ ...player, gold: 3, level: 3 });
    expect(xp.ok).toBe(false);

    const funded = buyExperience({ ...player, gold: 4, level: 3, experience: 0 });
    expect(funded.ok).toBe(true);
    if (funded.ok) {
      expect(funded.value.gold).toBe(0);
      expect(funded.value.gold).toBeGreaterThanOrEqual(0);
    }
  });

  it("computes interest, win gold, and streak gold from labelled tables", () => {
    expect(computeInterest(0)).toBe(0);
    expect(computeInterest(9)).toBe(0);
    expect(computeInterest(10)).toBe(1);
    expect(computeInterest(50)).toBe(5);
    expect(computeInterest(80)).toBe(5);

    const income = computeRoundIncome({
      goldHeld: 50,
      stageLabel: "2-2",
      outcome: "win",
      streak: { kind: "win", length: 6 },
    });
    expect(income.passive).toBe(5);
    expect(income.interest).toBe(5);
    expect(income.winGold).toBe(1);
    expect(income.streakGold).toBe(3);
    expect(income.totalKnown).toBe(14);
    expect(lookupPassiveIncome("1-1")).toBeNull();
    expect(lookupPassiveIncome("1-2")).toBe(2);
  });

  it("uses the labelled sell-value hook", () => {
    expect(computeSellValue(1, 1)).toBe(1);
    expect(computeSellValue(1, 2)).toBe(3);
    expect(computeSellValue(2, 2)).toBe(5);
    expect(computeSellValue(7, 3)).toBe(62);
  });
});
