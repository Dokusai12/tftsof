import { describe, expect, it } from "vitest";

import {
  CINDERWELL_ECONOMY_TABLES,
  SHOP_ODDS_COSTS,
  assertNormalizedOdds,
  normalizeShopOdds,
} from "../src/index.js";

describe("shop odds", () => {
  it("normalizes every labelled level so probabilities sum to 1", () => {
    for (const level of Object.keys(CINDERWELL_ECONOMY_TABLES.shopOddsByLevel.value).map(Number)) {
      const odds = normalizeShopOdds(level);
      assertNormalizedOdds(odds);
      const total = SHOP_ODDS_COSTS.reduce((sum, cost) => sum + odds.probabilities[cost], 0);
      expect(total).toBeCloseTo(1, 12);
      for (const cost of SHOP_ODDS_COSTS) {
        expect(odds.probabilities[cost]).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("keeps the Set 19 level 7 community row rather than the stale wiki row", () => {
    const odds = normalizeShopOdds(7);
    expect(odds.probabilities[1]).toBeCloseTo(0.16, 12);
    expect(odds.probabilities[2]).toBeCloseTo(0.3, 12);
    expect(odds.probabilities[3]).toBeCloseTo(0.43, 12);
    expect(odds.probabilities[4]).toBeCloseTo(0.1, 12);
    expect(odds.probabilities[5]).toBeCloseTo(0.01, 12);
  });

  it("labels shop odds as community figures, not official patch 19.2 rules", () => {
    expect(CINDERWELL_ECONOMY_TABLES.shopOddsByLevel.status).toBe("partially_verified");
    expect(CINDERWELL_ECONOMY_TABLES.disclaimer).toContain("Not official");
    expect(CINDERWELL_ECONOMY_TABLES.startingGold.status).toBe("unavailable");
    expect(CINDERWELL_ECONOMY_TABLES.startingGold.value).toBeNull();
  });
});
