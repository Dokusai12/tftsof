import { describe, expect, it } from "vitest";

import { asPlayerId } from "../src/ids.js";
import { createTestEngine, driveUntil, SLICE_CHAMPION_A } from "./helpers.js";

describe("elimination and placement", () => {
  it("applies simulated combat damage to player health", () => {
    const engine = createTestEngine();
    engine.startFromLobby();
    engine.skipOpeningEncounter();
    const playerId = asPlayerId("p1");
    const unit = engine.grantUnit(playerId, SLICE_CHAMPION_A);
    const moved = engine.applyCommand({
      commandId: "deploy-p1",
      matchId: engine.getState().matchId,
      playerId,
      sequence: 0,
      type: "move_unit",
      unitInstanceId: unit.instanceId,
      destination: { kind: "board", hex: { q: 3, r: 2 } },
    });
    expect(moved.accepted).toBe(true);
    const before = engine.getState().players.find((player) => player.playerId === playerId)?.health ?? 0;
    driveUntil(engine, (current) => current.getState().clock.roundIndex >= 2);
    const after = engine.getState().players.find((player) => player.playerId === playerId);
    expect(after?.combatHistory.length).toBeGreaterThan(0);
    expect((after?.health ?? 0) <= before).toBe(true);
  });

  it("rejects commands from eliminated players", () => {
    const engine = createTestEngine();
    engine.startFromLobby();
    driveUntil(engine, (current) => current.getState().phase === "final_results", 500);
    const eliminated = engine.getState().players.find((player) => player.eliminated);
    if (eliminated === undefined) {
      expect(engine.getState().phase).toBe("final_results");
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
    const engine = createTestEngine();
    driveUntil(engine, (current) => current.getState().phase === "final_results", 500);
    const state = engine.getState();
    expect(state.phase).toBe("final_results");
    expect(state.winnerId).not.toBeNull();
    const placements = state.players.map((player) => player.placement);
    expect(new Set(placements).size).toBe(8);
    expect(placements).toContain(1);
    expect(state.players.find((player) => player.playerId === state.winnerId)?.placement).toBe(1);
  });
});
