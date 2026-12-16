import { unitInstanceIdSchema } from "@cinderwell/protocol";
import { describe, expect, it } from "vitest";

import {
  auditPoolConservation,
  createSharedPool,
  remainingCopies,
  rollShop,
  takePoolCopies,
} from "../src/index.js";
import { TEST_ROSTER, championId, makePlayer } from "./fixtures.js";

describe("shared pool contesting", () => {
  it("conserves copies when two players roll from the same pool", () => {
    const pool = createSharedPool(TEST_ROSTER);
    const first = rollShop({
      player: makePlayer("holder", { gold: 10, level: 4 }),
      pool,
      champions: TEST_ROSTER,
      seed: "shared-holder",
    });
    expect(first.ok).toBe(true);
    if (!first.ok) {
      return;
    }
    const second = rollShop({
      player: makePlayer("challenger", { gold: 10, level: 4 }),
      pool: first.value.pool,
      champions: TEST_ROSTER,
      seed: "shared-challenger",
    });
    expect(second.ok).toBe(true);
    if (!second.ok) {
      return;
    }

    const report = auditPoolConservation({
      pool: second.value.pool,
      players: [first.value.player, second.value.player],
      champions: TEST_ROSTER,
    });
    expect(report.issues).toEqual([]);
    expect(report.conserved).toBe(true);
  });

  it("hides the last remaining copy from the second shop after the first shop reserves it", () => {
    let pool = createSharedPool(TEST_ROSTER);
    const contested = championId("cinder-ash-warden");
    const owner = makePlayer("copy-owner", { gold: 0, level: 1 });
    const heldCopies = remainingCopies(pool, contested) - 1;
    const taken = takePoolCopies(pool, contested, heldCopies);
    expect(taken.ok).toBe(true);
    if (!taken.ok) {
      return;
    }
    pool = taken.value;

    const holder = {
      ...owner,
      bench: [
        {
          instanceId: unitInstanceIdSchema.parse("held-two-star-a"),
          championId: contested,
          starLevel: 3,
          location: "bench" as const,
          hex: null,
          benchSlot: 0,
          itemIds: [],
          ownerId: owner.playerId,
        },
        {
          instanceId: unitInstanceIdSchema.parse("held-two-star-b"),
          championId: contested,
          starLevel: 3,
          location: "bench" as const,
          hex: null,
          benchSlot: 1,
          itemIds: [],
          ownerId: owner.playerId,
        },
        {
          instanceId: unitInstanceIdSchema.parse("held-two-star-c"),
          championId: contested,
          starLevel: 3,
          location: "bench" as const,
          hex: null,
          benchSlot: 2,
          itemIds: [],
          ownerId: owner.playerId,
        },
        {
          instanceId: unitInstanceIdSchema.parse("held-one-star-a"),
          championId: contested,
          starLevel: 1,
          location: "bench" as const,
          hex: null,
          benchSlot: 3,
          itemIds: [],
          ownerId: owner.playerId,
        },
        {
          instanceId: unitInstanceIdSchema.parse("held-one-star-b"),
          championId: contested,
          starLevel: 1,
          location: "bench" as const,
          hex: null,
          benchSlot: 4,
          itemIds: [],
          ownerId: owner.playerId,
        },
      ],
    };
    expect(heldCopies).toBe(29);

    let reservedByShop = false;
    for (let index = 0; index < 80; index += 1) {
      const first = rollShop({
        player: makePlayer(`holder-${String(index)}`, { gold: 10, level: 1 }),
        pool,
        champions: TEST_ROSTER,
        seed: `last-copy-${String(index)}`,
      });
      expect(first.ok).toBe(true);
      if (!first.ok) {
        return;
      }
      if (!first.value.player.shop.offers.some((offer) => offer.championId === contested)) {
        continue;
      }
      reservedByShop = true;
      expect(remainingCopies(first.value.pool, contested)).toBe(0);
      const second = rollShop({
        player: makePlayer(`challenger-${String(index)}`, { gold: 10, level: 1 }),
        pool: first.value.pool,
        champions: TEST_ROSTER,
        seed: `last-copy-challenger-${String(index)}`,
      });
      expect(second.ok).toBe(true);
      if (!second.ok) {
        return;
      }
      expect(second.value.player.shop.offers.some((offer) => offer.championId === contested)).toBe(false);
      const report = auditPoolConservation({
        pool: second.value.pool,
        players: [holder, first.value.player, second.value.player],
        champions: TEST_ROSTER,
      });
      expect(report.issues).toEqual([]);
      break;
    }
    expect(reservedByShop).toBe(true);
  });
});
