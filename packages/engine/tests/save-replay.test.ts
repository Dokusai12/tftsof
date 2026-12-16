import { describe, expect, it } from "vitest";

import { restoreEngine, serializeEngine } from "../src/match/serialize.js";
import { replayCommands, restoreReplay } from "../src/replay/replay.js";
import { createTestEngine, driveUntil, hostCombatFixture, playToEnd, TEST_MATCH } from "./helpers.js";

describe("serialization, save/restore, and replay", () => {
  it("roundtrips a mid-match save without changing the state hash", () => {
    const engine = createTestEngine({ seed: "save-seed", matchId: "match-save" });
    engine.startFromLobby();
    driveUntil(engine, (current) => current.getState().clock.roundIndex >= 2);
    const serialized = serializeEngine(engine);
    const restored = restoreEngine(serialized);
    expect(restored.hashState()).toBe(engine.hashState());
    expect(restored.getState()).toEqual(engine.getState());
    engine.endPlanning();
    restored.endPlanning();
    engine.resolvePendingCombats(hostCombatFixture);
    restored.resolvePendingCombats(hostCombatFixture);
    expect(restored.hashState()).toBe(engine.hashState());
  });

  it("replays the recorded action log to the same final state", () => {
    const engine = playToEnd(createTestEngine({ seed: "replay-seed", matchId: "match-replay" }));
    const record = engine.getReplay();
    expect(record.events.length).toBeGreaterThan(0);
    expect(record.actions.length).toBeGreaterThan(0);
    const restored = restoreReplay(record);
    expect(restored.hashState()).toBe(engine.hashState());
    const replayed = replayCommands({ ...TEST_MATCH, seed: "replay-seed", matchId: "match-replay" }, record);
    expect(replayed.getState().phase).toBe("final_results");
    expect(replayed.hashState()).toBe(engine.hashState());
  });
});
