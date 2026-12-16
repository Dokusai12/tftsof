import { describe, expect, it } from "vitest";

import {
  DEVELOPER_TOOLS_REJECTION,
  DeveloperToolsError,
  createDeveloperMatchTools,
  evaluateDeveloperToolsAccess,
  isExplicitDeveloperFlag,
} from "../src/index.js";
import {
  DISABLED_ACCESS,
  LOCAL_DEVELOPER_ACCESS,
  ORDINARY_MULTIPLAYER_ACCESS,
  SLICE_CHAMPION_ID,
  createToolsMatch,
} from "./helpers.js";

describe("developer tools flag gate", () => {
  it("treats only explicit enable values as the developer flag", () => {
    expect(isExplicitDeveloperFlag(true)).toBe(true);
    expect(isExplicitDeveloperFlag("1")).toBe(true);
    expect(isExplicitDeveloperFlag("true")).toBe(true);
    expect(isExplicitDeveloperFlag(false)).toBe(false);
    expect(isExplicitDeveloperFlag(undefined)).toBe(false);
    expect(isExplicitDeveloperFlag("")).toBe(false);
    expect(isExplicitDeveloperFlag("yes")).toBe(false);
    expect(isExplicitDeveloperFlag(1)).toBe(false);
  });

  it("stays disabled unless the explicit developer flag is set", () => {
    const denied = evaluateDeveloperToolsAccess(DISABLED_ACCESS);
    expect(denied.allowed).toBe(false);
    expect(denied.reason).toBe(DEVELOPER_TOOLS_REJECTION.flagUnset);

    const allowed = evaluateDeveloperToolsAccess(LOCAL_DEVELOPER_ACCESS);
    expect(allowed.allowed).toBe(true);
  });

  it("rejects every helper when the developer flag is unset and leaves match state unchanged", () => {
    const engine = createToolsMatch("gate-disabled");
    const before = engine.hashState();

    expect(() => createDeveloperMatchTools(engine, DISABLED_ACCESS)).toThrow(DeveloperToolsError);
    expect(() => createDeveloperMatchTools(engine, DISABLED_ACCESS)).toThrow(
      DEVELOPER_TOOLS_REJECTION.flagUnset,
    );
    expect(engine.hashState()).toBe(before);
    expect(engine.getState().players[0]?.gold).toBe(4);
  });

  it("rejects ordinary multiplayer clients even when the developer flag is set", () => {
    const engine = createToolsMatch("gate-multiplayer");
    const before = engine.hashState();
    const denied = evaluateDeveloperToolsAccess(ORDINARY_MULTIPLAYER_ACCESS);

    expect(denied.allowed).toBe(false);
    expect(denied.reason).toBe(DEVELOPER_TOOLS_REJECTION.ordinaryMultiplayer);
    expect(() => createDeveloperMatchTools(engine, ORDINARY_MULTIPLAYER_ACCESS)).toThrow(
      DEVELOPER_TOOLS_REJECTION.ordinaryMultiplayer,
    );
    expect(engine.hashState()).toBe(before);
  });

  it("allows a local developer session with the flag set to use the helpers", () => {
    const tools = createDeveloperMatchTools(createToolsMatch("gate-enabled"), LOCAL_DEVELOPER_ACCESS);
    const player = tools.addGold("p1", 6);
    expect(player.gold).toBe(10);
    const spawned = tools.spawnChampion({ playerId: "p1", championId: SLICE_CHAMPION_ID });
    expect(spawned.championId).toBe(SLICE_CHAMPION_ID);
    expect(tools.inspectPlayer("p1").bench).toHaveLength(1);
    expect(tools.inspectSharedPool().entries.length).toBeGreaterThan(0);
    expect(tools.exportMatchSnapshot().length).toBeGreaterThan(0);
  });
});
