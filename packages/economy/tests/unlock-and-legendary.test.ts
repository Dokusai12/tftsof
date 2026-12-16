import { describe, expect, it } from "vitest";

import {
  copiesForChampionCost,
  createSharedPool,
  oddsColumnForChampionCost,
  remainingCopies,
  rollShop,
} from "../src/index.js";
import { TEST_ROSTER, championId, makePlayer } from "./fixtures.js";

describe("unlockables and legendary copies", () => {
  it("puts nine copies of a 7-cost into the pool and maps it to the 5-cost odds column", () => {
    expect(copiesForChampionCost(7)).toBe(9);
    expect(oddsColumnForChampionCost(7)).toBe(5);
    const pool = createSharedPool(TEST_ROSTER);
    expect(remainingCopies(pool, championId("cinder-prism-titan"))).toBe(9);
  });

  it("does not offer a locked unlockable to a player who has not unlocked it", () => {
    const pool = createSharedPool(TEST_ROSTER);
    const player = makePlayer("locked-shopper", { gold: 20, level: 10 });
    for (let index = 0; index < 30; index += 1) {
      const rolled = rollShop({
        player,
        pool,
        champions: TEST_ROSTER,
        seed: `unlock-${String(index)}`,
      });
      expect(rolled.ok).toBe(true);
      if (!rolled.ok) {
        return;
      }
      expect(
        rolled.value.player.shop.offers.some(
          (offer) => offer.championId === championId("cinder-prism-titan"),
        ),
      ).toBe(false);
    }
  });
});
