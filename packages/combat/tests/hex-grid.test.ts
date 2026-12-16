import { describe, expect, it } from "vitest";

import { defaultCombatBounds, hexDistance, isInBounds } from "../src/index.js";
import { findHexPath } from "../src/movement/pathfind.js";
import { hexKey } from "../src/movement/hex-grid.js";

describe("combat hex grid", () => {
  it("measures adjacency as one hex", () => {
    expect(hexDistance({ q: 0, r: 0 }, { q: 1, r: 0 })).toBe(1);
    expect(hexDistance({ q: 0, r: 0 }, { q: 0, r: 0 })).toBe(0);
  });

  it("keeps pathfinding inside battlefield bounds and off occupied tiles", () => {
    const bounds = defaultCombatBounds();
    const blocked = new Set(["1,0"]);
    const path = findHexPath({
      start: { q: 0, r: 0 },
      isGoal: (coord) => coord.q === 2 && coord.r === 0,
      isBlocked: (coord) => blocked.has(hexKey(coord)),
      bounds,
      heuristicTarget: { q: 2, r: 0 },
      attackRange: 0,
    });

    expect(path).not.toBeNull();
    expect(path?.some((coord) => coord.q === 1 && coord.r === 0)).toBe(false);
    expect(path?.every((coord) => isInBounds(coord, bounds))).toBe(true);
    expect(isInBounds({ q: -1, r: 0 }, bounds)).toBe(false);
  });
});
