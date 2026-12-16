import { describe, expect, it } from "vitest";

import { AI_PLAYSTYLES, chooseCommands } from "../src/index.js";
import { AI_TEST_CONTENT, createAiMatch, driveAiMatch } from "./helpers.js";

function commandTrace(seed: string, playstyle: (typeof AI_PLAYSTYLES)[number], difficulty: "easy" | "medium" | "hard") {
  return driveAiMatch({
    seed,
    difficulty,
    playstyles: Array.from({ length: 8 }, () => playstyle),
    maxPlanningPhases: 4,
  }).commands.map((entry) => ({
    type: entry.command.type,
    playerId: entry.command.playerId,
    sequence: entry.command.sequence,
    payload: entry.command,
  }));
}

describe("AI determinism", () => {
  it("chooses the same commands for two seeded runs", () => {
    const first = commandTrace("cinderwell-ai-determinism", "flexible_adaptive", "hard");
    const second = commandTrace("cinderwell-ai-determinism", "flexible_adaptive", "hard");
    expect(second).toEqual(first);
    expect(first.length).toBeGreaterThan(8);
  });

  it("keeps snapshot decisions stable for the same request", () => {
    const engine = createAiMatch("cinderwell-ai-snapshot");
    engine.startFromLobby();
    const request = {
      match: engine.getState(),
      playerId: "p3",
      seed: "cinderwell-ai-snapshot",
      sequence: 0,
      playstyle: "economy_leveling" as const,
      difficulty: "medium" as const,
      content: AI_TEST_CONTENT,
    };
    expect(chooseCommands(request)).toEqual(chooseCommands(request));
  });
});
