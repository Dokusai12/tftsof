import { unitInstanceIdSchema } from "@cinderwell/protocol";
import { describe, expect, it } from "vitest";

import {
  auditPoolConservation,
  buyShopOffer,
  combineStarUpgrades,
  countChampionCopies,
  createSharedPool,
  refreshShop,
  releaseEliminatedPlayer,
  remainingCopies,
  rollShop,
  sellOwnedUnit,
  setShopLock,
  takePoolCopies,
} from "../src/index.js";
import { TEST_ROSTER, championId, makePlayer } from "./fixtures.js";

function expectConserved(
  pool: ReturnType<typeof createSharedPool>,
  players: readonly ReturnType<typeof makePlayer>[],
): void {
  const report = auditPoolConservation({
    pool,
    players,
    champions: TEST_ROSTER,
  });
  expect(report.issues).toEqual([]);
  expect(report.conserved).toBe(true);
}

describe("shared pool conservation", () => {
  it("conserves copies across shop reservation, buy, sell, and elimination", () => {
    let pool = createSharedPool(TEST_ROSTER);
    let player = makePlayer("buyer", { gold: 30, level: 4 });
    expectConserved(pool, [player]);

    const rolled = rollShop({
      player,
      pool,
      champions: TEST_ROSTER,
      seed: "pool-roll-1",
    });
    expect(rolled.ok).toBe(true);
    if (!rolled.ok) {
      return;
    }
    pool = rolled.value.pool;
    player = rolled.value.player;
    expect(player.shop.offers).toHaveLength(5);
    expectConserved(pool, [player]);

    const offer = player.shop.offers.find((entry) => entry.championId !== null);
    expect(offer?.championId).not.toBeNull();
    if (offer === undefined || offer.championId === null) {
      return;
    }
    const reservedChampion = offer.championId;
    const remainingBeforeBuy = remainingCopies(pool, reservedChampion);

    const bought = buyShopOffer({
      player,
      pool,
      champions: TEST_ROSTER,
      shopSlotIndex: offer.slotIndex,
      unitInstanceId: "bought-1",
    });
    expect(bought.ok).toBe(true);
    if (!bought.ok) {
      return;
    }
    pool = bought.value.pool;
    player = bought.value.player;
    expect(remainingCopies(pool, reservedChampion)).toBe(remainingBeforeBuy);
    expect(player.gold).toBeGreaterThanOrEqual(0);
    expectConserved(pool, [player]);

    const owned = player.bench[0] ?? player.board[0];
    expect(owned).toBeDefined();
    if (owned === undefined) {
      return;
    }

    const sold = sellOwnedUnit({
      player,
      pool,
      champions: TEST_ROSTER,
      unitInstanceId: owned.instanceId,
    });
    expect(sold.ok).toBe(true);
    if (!sold.ok) {
      return;
    }
    pool = sold.value.pool;
    player = sold.value.player;
    expect(sold.value.copiesReturned).toBe(1);
    expectConserved(pool, [player]);

    const refreshed = refreshShop({
      player,
      pool,
      champions: TEST_ROSTER,
      seed: "pool-roll-2",
    });
    expect(refreshed.ok).toBe(true);
    if (!refreshed.ok) {
      return;
    }
    pool = refreshed.value.pool;
    player = refreshed.value.player;
    expectConserved(pool, [player]);

    const released = releaseEliminatedPlayer({
      player,
      pool,
      champions: TEST_ROSTER,
    });
    expect(released.ok).toBe(true);
    if (!released.ok) {
      return;
    }
    expectConserved(released.value.pool, [released.value.player]);
    for (const champion of TEST_ROSTER) {
      expect(remainingCopies(released.value.pool, champion.id)).toBe(
        auditPoolConservation({
          pool: released.value.pool,
          players: [released.value.player],
          champions: TEST_ROSTER,
        }).totals[champion.id],
      );
    }
  });

  it("returns reserved shop copies when a shop is refreshed and keeps them while locked", () => {
    let pool = createSharedPool(TEST_ROSTER);
    let player = makePlayer("locker", { gold: 20, level: 5 });
    const first = rollShop({
      player,
      pool,
      champions: TEST_ROSTER,
      seed: "lock-1",
    });
    expect(first.ok).toBe(true);
    if (!first.ok) {
      return;
    }
    const reservedIds = first.value.player.shop.offers
      .map((offer) => offer.championId)
      .filter((id) => id !== null);
    player = setShopLock(first.value.player, true);
    pool = first.value.pool;

    const lockedRefresh = refreshShop({
      player,
      pool,
      champions: TEST_ROSTER,
      seed: "lock-2",
    });
    expect(lockedRefresh.ok).toBe(true);
    if (!lockedRefresh.ok) {
      return;
    }
    expect(lockedRefresh.value.player.shop.offers).toEqual(player.shop.offers);
    expectConserved(lockedRefresh.value.pool, [lockedRefresh.value.player]);

    const unlocked = setShopLock(lockedRefresh.value.player, false);
    const second = refreshShop({
      player: unlocked,
      pool: lockedRefresh.value.pool,
      champions: TEST_ROSTER,
      seed: "lock-3",
    });
    expect(second.ok).toBe(true);
    if (!second.ok) {
      return;
    }
    expectConserved(second.value.pool, [second.value.player]);
    expect(reservedIds.length).toBeGreaterThan(0);
  });

  it("leaves empty slots when a cost tier or the whole eligible pool is depleted", () => {
    let pool = createSharedPool(TEST_ROSTER);
    const player = makePlayer("empty", { gold: 10, level: 1 });
    for (const champion of TEST_ROSTER.filter((entry) => entry.cost === 1)) {
      const taken = takePoolCopies(pool, champion.id, remainingCopies(pool, champion.id));
      expect(taken.ok).toBe(true);
      if (taken.ok) {
        pool = taken.value;
      }
    }

    const rolled = rollShop({
      player,
      pool,
      champions: TEST_ROSTER,
      seed: "empty-tier",
    });
    expect(rolled.ok).toBe(true);
    if (!rolled.ok) {
      return;
    }
    expect(rolled.value.player.shop.offers).toHaveLength(5);
    expect(rolled.value.player.shop.offers.every((offer) => offer.championId === null)).toBe(true);
  });

  it("never offers a champion whose remaining copies are zero", () => {
    let pool = createSharedPool(TEST_ROSTER);
    const target = championId("cinder-ash-warden");
    const taken = takePoolCopies(pool, target, remainingCopies(pool, target));
    expect(taken.ok).toBe(true);
    if (!taken.ok) {
      return;
    }
    pool = taken.value;

    for (let index = 0; index < 40; index += 1) {
      const rolled = rollShop({
        player: makePlayer(`roller-${String(index)}`, { gold: 10, level: 2 }),
        pool,
        champions: TEST_ROSTER,
        seed: `no-infinite-${String(index)}`,
      });
      expect(rolled.ok).toBe(true);
      if (!rolled.ok) {
        return;
      }
      expect(rolled.value.player.shop.offers.some((offer) => offer.championId === target)).toBe(false);
    }
  });

  it("combines three copies without duplicating or losing copies", () => {
    const player = makePlayer("combiner", {
      bench: [1, 2, 3].map((slot) => ({
        instanceId: unitInstanceIdSchema.parse(`copy-${String(slot)}`),
        championId: championId("cinder-ash-warden"),
        starLevel: 1,
        location: "bench" as const,
        hex: null,
        benchSlot: slot - 1,
        itemIds: [],
        ownerId: makePlayer("combiner").playerId,
      })),
    });
    expect(countChampionCopies(player, championId("cinder-ash-warden"))).toBe(3);
    const combined = combineStarUpgrades(player);
    expect(combined.combined).toBe(true);
    expect(combined.player.bench).toHaveLength(1);
    expect(combined.player.bench[0]?.starLevel).toBe(2);
    expect(countChampionCopies(combined.player, championId("cinder-ash-warden"))).toBe(3);
  });

  it("returns three copies when a two-star unit is sold", () => {
    let pool = createSharedPool(TEST_ROSTER);
    const champion = championId("cinder-ash-warden");
    const taken = takePoolCopies(pool, champion, 3);
    expect(taken.ok).toBe(true);
    if (!taken.ok) {
      return;
    }
    pool = taken.value;
    const owner = makePlayer("seller", { gold: 0 });
    const player = {
      ...owner,
      bench: [
        {
          instanceId: unitInstanceIdSchema.parse("two-star"),
          championId: champion,
          starLevel: 2,
          location: "bench" as const,
          hex: null,
          benchSlot: 0,
          itemIds: [],
          ownerId: owner.playerId,
        },
      ],
    };
    expectConserved(pool, [player]);
    const sold = sellOwnedUnit({
      player,
      pool,
      champions: TEST_ROSTER,
      unitInstanceId: unitInstanceIdSchema.parse("two-star"),
    });
    expect(sold.ok).toBe(true);
    if (!sold.ok) {
      return;
    }
    expect(sold.value.copiesReturned).toBe(3);
    expect(sold.value.goldGained).toBe(3);
    expectConserved(sold.value.pool, [sold.value.player]);
  });
});
