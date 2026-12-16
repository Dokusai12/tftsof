import { restoreEngine } from "@cinderwell/engine";
import { describe, expect, it } from "vitest";

import { createDeveloperMatchTools } from "../src/index.js";
import { LOCAL_DEVELOPER_ACCESS, SLICE_CHAMPION_ID, createToolsMatch } from "./helpers.js";

describe("developer match snapshot round trip", () => {
  it("exports a snapshot that restores to the same state hash and can continue", () => {
    const tools = createDeveloperMatchTools(
      createToolsMatch("snapshot-roundtrip"),
      LOCAL_DEVELOPER_ACCESS,
    );
    tools.addGold("p1", 3);
    tools.setLevel("p1", 4);
    tools.spawnChampion({ playerId: "p1", championId: SLICE_CHAMPION_ID });

    const snapshot = tools.exportMatchSnapshot();
    const originalHash = tools.getEngine().hashState();
    const originalState = tools.getEngine().getState();

    const restored = restoreEngine(snapshot);
    expect(restored.hashState()).toBe(originalHash);
    expect(restored.getState()).toEqual(originalState);

    tools.getEngine().endPlanning();
    restored.endPlanning();
    expect(restored.hashState()).toBe(tools.getEngine().hashState());
  });

  it("restores an exported snapshot through the gated tools session", () => {
    const tools = createDeveloperMatchTools(
      createToolsMatch("snapshot-session"),
      LOCAL_DEVELOPER_ACCESS,
    );
    tools.addGold("p2", 5);
    const snapshot = tools.exportMatchSnapshot();
    const hash = tools.getEngine().hashState();

    tools.addGold("p2", 9);
    expect(tools.inspectPlayer("p2").gold).not.toBe(
      JSON.parse(snapshot).match.players[1].gold,
    );

    tools.restoreMatchSnapshot(snapshot);
    expect(tools.getEngine().hashState()).toBe(hash);
    expect(tools.inspectPlayer("p2").gold).toBe(JSON.parse(snapshot).match.players[1].gold);
  });
});
