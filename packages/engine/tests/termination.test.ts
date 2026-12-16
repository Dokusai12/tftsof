import { describe, expect, it } from "vitest";

import { MATCH_ASSUMPTIONS } from "../src/assumptions.js";
import { createTestEngine, playToEnd } from "./helpers.js";

describe("match termination", () => {
  it("terminates an eight-player match in final_results", () => {
    const engine = playToEnd(createTestEngine({ seed: "termination-seed", matchId: "match-term" }));
    const state = engine.getState();
    expect(state.phase).toBe("final_results");
    expect(state.clock.roundIndex).toBeLessThan(MATCH_ASSUMPTIONS.maxRounds);
    expect(state.winnerId).not.toBeNull();
    expect(engine.getEvents().some((event) => event.type === "match_completed")).toBe(true);
    expect(state.players.filter((player) => !player.eliminated)).toHaveLength(1);
  });

  it("does not remain blocked after combat fixtures are submitted", () => {
    const engine = createTestEngine({ seed: "termination-progress", matchId: "match-progress" });
    engine.startFromLobby();
    let sawCombat = false;
    for (let step = 0; step < 30; step += 1) {
      engine.runUntilBlocked();
      const phase = engine.getState().phase;
      if (phase === "planning") {
        engine.endPlanning();
      } else if (phase === "combat" || phase === "initial_pve") {
        sawCombat = true;
        engine.resolvePendingCombats((input) => ({
          winner: "attacker",
          durationTicks: 1,
          survivingUnits: [...input.attacker.units],
          events: [],
          statistics: { ticks: 1, damageByUnit: {} },
          playerDamage: 10,
          finalStateHash: `progress-${input.seed}`,
        }));
        expect(engine.getState().phase).not.toBe("combat");
        expect(engine.getState().phase).not.toBe("initial_pve");
      }
    }
    expect(sawCombat).toBe(true);
  });
});
