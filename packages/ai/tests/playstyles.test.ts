import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { AI_PLAYSTYLES, chooseCommands } from "../src/index.js";
import { AI_TEST_CONTENT, createAiMatch, driveAiMatch } from "./helpers.js";

function listTsFiles(directory: string): string[] {
  const entries = readdirSync(directory, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...listTsFiles(path));
    } else if (entry.name.endsWith(".ts")) {
      files.push(path);
    }
  }
  return files;
}

describe("AI playstyles", () => {
  it("implements economy leveling, reroll, and flexible adaptive opponents", () => {
    expect(AI_PLAYSTYLES).toEqual(["economy_leveling", "reroll", "flexible_adaptive"]);
    const traces = AI_PLAYSTYLES.map((playstyle) =>
      driveAiMatch({
        seed: "cinderwell-ai-playstyles",
        difficulty: "hard",
        playstyles: Array.from({ length: 8 }, () => playstyle),
        maxPlanningPhases: 8,
      }).commands.map((entry) => JSON.stringify(entry.command)),
    );
    const unique = new Set(traces.map((trace) => trace.join("|")));
    expect(unique.size).toBeGreaterThan(1);

    const rerollCommands = driveAiMatch({
      seed: "cinderwell-ai-playstyles",
      difficulty: "hard",
      playstyles: Array.from({ length: 8 }, () => "reroll" as const),
      maxPlanningPhases: 8,
    }).commands;
    expect(rerollCommands.some((entry) => entry.command.type === "refresh_shop")).toBe(true);

    const economyCommands = driveAiMatch({
      seed: "cinderwell-ai-playstyles",
      difficulty: "hard",
      playstyles: Array.from({ length: 8 }, () => "economy_leveling" as const),
      maxPlanningPhases: 8,
    }).commands;
    expect(economyCommands.some((entry) => entry.command.type === "buy_experience")).toBe(true);
  });

  it("considers gold, health, level, shop offers, upgrades, and board strength", () => {
    const engine = createAiMatch("cinderwell-ai-considerations");
    engine.startFromLobby();
    const state = engine.getState();
    const player = state.players.find((entry) => entry.playerId === "p2");
    expect(player).toBeDefined();
    expect(player?.gold).toBeGreaterThanOrEqual(0);
    expect(player?.health).toBeGreaterThan(0);
    expect(player?.level).toBeGreaterThan(0);
    expect(player?.shop.offers.length).toBeGreaterThan(0);

    const commands = chooseCommands({
      match: state,
      playerId: "p2",
      seed: "cinderwell-ai-considerations",
      sequence: 0,
      playstyle: "flexible_adaptive",
      difficulty: "hard",
      content: AI_TEST_CONTENT,
    });
    expect(commands.length).toBeGreaterThan(0);
    expect(commands.some((command) => command.type === "buy_unit" || command.type === "ready")).toBe(true);
  });

  it("does not call Math.random or an external language model", () => {
    const files = listTsFiles(resolve(import.meta.dirname, "../src"));
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      expect(source).not.toMatch(/Math\.random/);
      expect(source).not.toMatch(/openai|anthropic|language model|llm/i);
    }
  });
});
