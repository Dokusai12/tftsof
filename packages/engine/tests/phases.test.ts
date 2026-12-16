import { MATCH_PHASES } from "@cinderwell/protocol";
import { describe, expect, it } from "vitest";

import { createTestEngine, driveUntil, hostCombatFixture } from "./helpers.js";

describe("match phase machine", () => {
  it("creates eight players in lobby with independent state fields", () => {
    const engine = createTestEngine();
    const state = engine.getState();
    expect(state.phase).toBe("lobby");
    expect(state.players).toHaveLength(8);
    expect(state.activePlayerIds).toHaveLength(8);
    for (const player of state.players) {
      expect(player.health).toBe(100);
      expect(player.gold).toBe(0);
      expect(player.experience).toBe(0);
      expect(player.level).toBe(1);
      expect(player.board).toEqual([]);
      expect(player.bench).toEqual([]);
      expect(player.shop.offers).toHaveLength(5);
      expect(player.streak).toEqual({ kind: "none", length: 0 });
      expect(player.eliminated).toBe(false);
    }
  });

  it("advances from lobby through setup into planning without deadlock", () => {
    const engine = createTestEngine();
    engine.startFromLobby();
    const state = engine.runUntilBlocked();
    expect(state.phase).toBe("planning");
    const phases = engine
      .getEvents()
      .filter((event) => event.type === "phase_changed")
      .map((event) => (event.type === "phase_changed" ? event.payload.to : event.phase));
    expect(phases).toContain("setup");
    expect(phases).toContain("opening_encounter");
    expect(phases).toContain("income");
    expect(phases).toContain("stage_transition");
    expect(phases).toContain("planning");
  });

  it("hands combat off and continues through resolution, income, and stage transition", () => {
    const engine = createTestEngine();
    engine.startFromLobby();
    driveUntil(engine, (current) => current.getState().clock.roundIndex >= 1 && current.getState().phase === "planning");
    engine.endPlanning();
    expect(["combat", "initial_pve"]).toContain(engine.getState().phase);
    expect(engine.getPendingCombats().length).toBeGreaterThan(0);
    engine.resolvePendingCombats(hostCombatFixture);
    const phases = engine
      .getEvents()
      .filter((event) => event.type === "phase_changed")
      .map((event) => (event.type === "phase_changed" ? event.payload.to : ""));
    expect(phases).toContain("combat_resolution");
    expect(phases).toContain("income");
    expect(engine.getState().phase).toBe("planning");
    expect(engine.getState().clock.roundIndex).toBeGreaterThanOrEqual(2);
  });

  it("never leaves an automatic phase blocked except lobby, planning, and combat handoff", () => {
    const engine = createTestEngine();
    engine.startFromLobby();
    for (let step = 0; step < 40; step += 1) {
      engine.runUntilBlocked();
      const phase = engine.getState().phase;
      expect(MATCH_PHASES).toContain(phase);
      if (phase === "final_results") {
        break;
      }
      expect(["lobby", "planning", "combat", "initial_pve"]).toContain(phase);
      if (phase === "planning") {
        engine.endPlanning();
      } else if (phase === "combat" || phase === "initial_pve") {
        engine.resolvePendingCombats(hostCombatFixture);
      }
    }
  });
});
