import { describe, expect, it } from "vitest";

import { MATCH_ASSUMPTIONS } from "../src/assumptions.js";
import { createTestEngine, playToEnd } from "./helpers.js";

describe("match termination", () => {
  it("terminates an eight-player match in final_results", () => {
    const engine = playToEnd(createTestEngine({ seed: "termination-seed", matchId: "match-term" }));
    const state = engine.getState();
    expect(state.phase).toBe("final_results");
    expect(state.clock.roundIndex).toBeLessThanOrEqual(MATCH_ASSUMPTIONS.maxRounds);
    expect(state.winnerId).not.toBeNull();
    expect(engine.getEvents().some((event) => event.type === "match_completed")).toBe(true);
  });

  it("does not remain blocked after simulated combat resolves", () => {
    const engine = createTestEngine({ seed: "termination-progress", matchId: "match-progress" });
    engine.startFromLobby();
    let sawCombat = false;
    for (let step = 0; step < 40; step += 1) {
      engine.runUntilBlocked();
      const phase = engine.getState().phase;
      if (phase === "opening_encounter") {
        engine.skipOpeningEncounter();
        continue;
      }
      if (phase === "shared_draft") {
        engine.skipSharedDraft();
        continue;
      }
      if (phase === "planning") {
        engine.endPlanning();
        sawCombat = engine.getReplay().combatResults.length > 0 || sawCombat;
        expect(engine.getState().phase).not.toBe("combat");
        expect(engine.getState().phase).not.toBe("initial_pve");
      }
    }
    expect(sawCombat).toBe(true);
  });

  it("rejects a predetermined combat winner", () => {
    const engine = createTestEngine({ seed: "reject-fixture", matchId: "match-reject" });
    engine.startFromLobby();
    expect(() =>
      engine.submitCombatResult("nope", {
        winner: "attacker",
        durationTicks: 1,
        survivingUnits: [],
        events: [],
        statistics: { ticks: 1, damageByUnit: {} },
        playerDamage: 40,
        finalStateHash: "fixture",
      }),
    ).toThrow(/predetermined winner/i);
  });
});
