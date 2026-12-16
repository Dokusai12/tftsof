import { describe, expect, it } from "vitest";

import { playToEnd, createTestEngine } from "./helpers.js";

describe("determinism", () => {
  it("produces the same final hash for the same seed and host combat fixtures", () => {
    const first = playToEnd(createTestEngine({ seed: "determinism-seed", matchId: "match-det" }));
    const second = playToEnd(createTestEngine({ seed: "determinism-seed", matchId: "match-det" }));
    expect(first.hashState()).toBe(second.hashState());
    expect(first.getState()).toEqual(second.getState());
    expect(first.getEvents().map((event) => event.type)).toEqual(
      second.getEvents().map((event) => event.type),
    );
  });

  it("diverges when the seed changes", () => {
    const first = playToEnd(createTestEngine({ seed: "seed-a", matchId: "match-a" }));
    const second = playToEnd(createTestEngine({ seed: "seed-b", matchId: "match-b" }));
    const firstHistory = first.getState().players.map((player) => player.combatHistory);
    const secondHistory = second.getState().players.map((player) => player.combatHistory);
    expect(firstHistory).not.toEqual(secondHistory);
  });
});
