import { describe, expect, it } from "vitest";

import { createTestEngine, driveUntil, hostCombatFixture, playToEnd } from "./helpers.js";

describe("elimination and placement", () => {
  it("eliminates players at or below zero health and records placements", () => {
    const engine = createTestEngine();
    engine.startFromLobby();
    driveUntil(
      engine,
      (current) => current.getState().players.some((player) => player.eliminated),
      300,
    );
    const eliminated = engine.getState().players.filter((player) => player.eliminated);
    expect(eliminated.length).toBeGreaterThan(0);
    for (const player of eliminated) {
      expect(player.health).toBeLessThanOrEqual(0);
      expect(player.placement).toBeGreaterThan(1);
      expect(engine.getState().eliminatedPlayerIds).toContain(player.playerId);
      expect(engine.getState().activePlayerIds).not.toContain(player.playerId);
    }
    expect(engine.getEvents().some((event) => event.type === "player_eliminated")).toBe(true);
  });

  it("rejects commands from eliminated players", () => {
    const engine = createTestEngine();
    engine.startFromLobby();
    driveUntil(
      engine,
      (current) => current.getState().players.some((player) => player.eliminated),
      300,
    );
    const eliminated = engine.getState().players.find((player) => player.eliminated);
    expect(eliminated).toBeDefined();
    if (eliminated === undefined) {
      return;
    }
    const hash = engine.hashState();
    const ack = engine.applyCommand({
      commandId: "elim-ready",
      matchId: engine.getState().matchId,
      playerId: eliminated.playerId,
      sequence: 0,
      type: "ready",
    });
    expect(ack.accepted).toBe(false);
    expect(engine.hashState()).toBe(hash);
  });

  it("finishes with one winner and unique placements", () => {
    const engine = playToEnd(createTestEngine());
    const state = engine.getState();
    expect(state.phase).toBe("final_results");
    expect(state.winnerId).not.toBeNull();
    const placements = state.players.map((player) => player.placement);
    expect(new Set(placements).size).toBe(8);
    expect(placements).toContain(1);
    expect(state.players.find((player) => player.playerId === state.winnerId)?.placement).toBe(1);
  });
});
