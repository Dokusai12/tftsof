import {
  matchesAreRepeatable,
  parseSimulateArgs,
  runHeadlessBatch,
  runHeadlessMatch,
} from "@cinderwell/testing";
import { describe, expect, it } from "vitest";

describe("headless match runner", () => {
  it("parses pnpm-style simulate arguments", () => {
    expect(parseSimulateArgs(["--matches", "10"])).toEqual({
      matches: 10,
      seedPrefix: "cinderwell-sim",
      checkRepeat: true,
      help: false,
    });
    expect(parseSimulateArgs(["--", "--matches=2", "--seed-prefix", "probe", "--no-repeat-check"])).toEqual({
      matches: 2,
      seedPrefix: "probe",
      checkRepeat: false,
      help: false,
    });
  });

  it("plays an eight-player match to final results without a browser", () => {
    expect((globalThis as { window?: unknown }).window).toBeUndefined();
    const result = runHeadlessMatch({ seed: "headless-runner-one", matchId: "headless-runner-one" });
    expect(result.exception).toBeNull();
    expect(result.completed).toBe(true);
    expect(result.phase).toBe("final_results");
    expect(result.winnerId).not.toBeNull();
    expect(result.placements).toHaveLength(8);
    expect(result.combatCount).toBeGreaterThan(0);
    expect(result.commandCount).toBeGreaterThan(8);
  }, 30_000);

  it("repeats the same seed with the same hash, combats, and placements", () => {
    const first = runHeadlessMatch({ seed: "headless-runner-repeat", matchId: "headless-repeat" });
    const second = runHeadlessMatch({ seed: "headless-runner-repeat", matchId: "headless-repeat" });
    expect(matchesAreRepeatable(first, second)).toBe(true);
    expect(second.stateHash).toBe(first.stateHash);
  }, 30_000);

  it("runs a two-match batch and records completion", () => {
    const batch = runHeadlessBatch({
      matches: 2,
      seedPrefix: "headless-batch-test",
      checkRepeat: true,
    });
    expect(batch.requested).toBe(2);
    expect(batch.completed).toBe(2);
    expect(batch.completionRate).toBe(1);
    expect(batch.exceptions).toEqual([]);
    expect(batch.seedRepeat?.repeated).toBe(true);
  }, 60_000);
});
