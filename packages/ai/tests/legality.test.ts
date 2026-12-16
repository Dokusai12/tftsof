import { MATCH_ASSUMPTIONS } from "@cinderwell/engine";
import { describe, expect, it } from "vitest";

import { chooseCommands, isCommandLegalInPhase } from "../src/index.js";
import { AI_TEST_CONTENT, applyAiCommandsForPhase, createAiMatch, driveAiMatch } from "./helpers.js";

describe("AI command legality", () => {
  it("emits only commands that are legal in the current phase and accepted by the engine", () => {
    const seed = "cinderwell-ai-legality";
    const engine = createAiMatch(seed);
    const sequences = new Map<string, number>();
    const options = { seed, difficulty: "hard" as const };

    const lobbyCommands = applyAiCommandsForPhase(engine, options, sequences);
    expect(lobbyCommands.length).toBe(8);
    expect(lobbyCommands.every((entry) => entry.command.type === "ready")).toBe(true);
    expect(engine.getState().phase).toBe("planning");

    const driven = driveAiMatch({ seed: "cinderwell-ai-legality-drive", maxPlanningPhases: 5 });
    expect(driven.commands.length).toBeGreaterThan(8);
    for (const entry of driven.commands) {
      expect(isCommandLegalInPhase(entry.phase, entry.command.type)).toBe(true);
    }
    expect(driven.engine.getState().players.every((player) => player.gold >= 0)).toBe(true);
    expect(driven.engine.getState().players[0]?.health).toBeLessThanOrEqual(MATCH_ASSUMPTIONS.startingHealth);
  });

  it("does not invent gold, shops, or combat bonuses for any difficulty", () => {
    const seed = "cinderwell-ai-fairness";
    for (const difficulty of ["easy", "medium", "hard"] as const) {
      const engine = createAiMatch(seed);
      const before = engine.getState();
      chooseCommands({
        match: before,
        playerId: "p2",
        seed,
        sequence: 0,
        playstyle: "reroll",
        difficulty,
        content: AI_TEST_CONTENT,
      });
      const after = engine.getState();
      expect(after.players.map((player) => player.gold)).toEqual(before.players.map((player) => player.gold));
      expect(after.players.map((player) => player.health)).toEqual(before.players.map((player) => player.health));
      expect(after.players.map((player) => player.shop)).toEqual(before.players.map((player) => player.shop));
      expect(after.sharedPool).toEqual(before.sharedPool);
    }
  });
});
