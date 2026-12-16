import { MATCH_ASSUMPTIONS } from "@cinderwell/engine";
import { describe, expect, it } from "vitest";

import { DeveloperToolsError, createDeveloperMatchTools } from "../src/index.js";
import { LOCAL_DEVELOPER_ACCESS, SLICE_CHAMPION_ID, createToolsMatch } from "./helpers.js";

describe("engine-backed developer helpers", () => {
  it("adds gold, sets level, and inspects player and pool state", () => {
    const tools = createDeveloperMatchTools(
      createToolsMatch("helpers-inspect"),
      LOCAL_DEVELOPER_ACCESS,
    );
    const startingGold = tools.inspectPlayer("p1").gold;
    const poolBefore = tools.inspectSharedPool();
    const ashlingBefore = poolBefore.entries.find((entry) => entry.championId === SLICE_CHAMPION_ID);

    const afterGold = tools.addGold("p1", 8);
    expect(afterGold.gold).toBe(startingGold + 8);

    const afterLevel = tools.setLevel("p1", 5);
    expect(afterLevel.level).toBe(5);
    expect(tools.inspectPlayer("p1").gold).toBe(startingGold + 8);

    const spawned = tools.spawnChampion({ playerId: "p1", championId: SLICE_CHAMPION_ID });
    expect(spawned.championId).toBe(SLICE_CHAMPION_ID);
    expect(tools.inspectPlayer("p1").bench.some((unit) => unit.instanceId === spawned.instanceId)).toBe(
      true,
    );

    const ashlingAfter = tools
      .inspectSharedPool()
      .entries.find((entry) => entry.championId === SLICE_CHAMPION_ID);
    expect(ashlingAfter?.remaining).toBe((ashlingBefore?.remaining ?? 0) - 1);
  });

  it("rejects invalid gold, level, and unknown champions without changing state", () => {
    const tools = createDeveloperMatchTools(
      createToolsMatch("helpers-reject"),
      LOCAL_DEVELOPER_ACCESS,
    );
    const before = tools.getEngine().hashState();

    expect(() => tools.addGold("p1", 1.5)).toThrow(DeveloperToolsError);
    expect(() => tools.addGold("p1", -20)).toThrow(/negative/i);
    expect(() => tools.setLevel("p1", 0)).toThrow(DeveloperToolsError);
    expect(() => tools.setLevel("p1", MATCH_ASSUMPTIONS.maxLevel + 1)).toThrow(DeveloperToolsError);
    expect(() =>
      tools.spawnChampion({ playerId: "p1", championId: "not-in-current-content" }),
    ).toThrow(/current match content/i);
    expect(tools.getEngine().hashState()).toBe(before);
  });
});
