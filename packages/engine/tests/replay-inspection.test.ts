import { describe, expect, it } from "vitest";

import { inspectCombatResult } from "../src/replay/combat-inspection.js";
import { inspectMatch, recordMatchReplay } from "../src/replay/recorder.js";
import { inspectReplayedCombat, replayMatch, replayRecordedCombat } from "../src/replay/playback.js";
import { createTestEngine, driveUntil, playToEnd, TEST_MATCH } from "./helpers.js";

function buyAndDeploy(
  engine: ReturnType<typeof createTestEngine>,
  playerId: string,
  sequence: number,
): number {
  const player = engine.getState().players.find((entry) => entry.playerId === playerId);
  if (player === undefined) {
    throw new Error(`Missing player ${playerId}`);
  }
  const offer = player.shop.offers.find(
    (entry) =>
      !entry.sold && entry.championId !== null && entry.cost !== null && entry.cost <= player.gold,
  );
  if (offer === undefined) {
    throw new Error(`Player ${playerId} has no affordable shop offer.`);
  }
  const bought = engine.applyCommand({
    commandId: `${playerId}-buy-${sequence}`,
    matchId: engine.getState().matchId,
    playerId,
    sequence,
    type: "buy_unit",
    shopSlotIndex: offer.slotIndex,
  });
  expect(bought.accepted).toBe(true);
  const afterBuy = engine.getState().players.find((entry) => entry.playerId === playerId);
  const unit = afterBuy?.bench[0];
  if (unit === undefined) {
    throw new Error(`Player ${playerId} did not receive a bench unit.`);
  }
  const deployed = engine.applyCommand({
    commandId: `${playerId}-deploy-${sequence}`,
    matchId: engine.getState().matchId,
    playerId,
    sequence: sequence + 1,
    type: "move_unit",
    unitInstanceId: unit.instanceId,
    destination: { kind: "board", hex: { q: 3, r: 2 } },
  });
  expect(deployed.accepted).toBe(true);
  return sequence + 2;
}

function playDeployedMatch(seed: string, matchId: string) {
  const engine = createTestEngine({ seed, matchId });
  engine.startFromLobby();
  expect(engine.getState().phase).toBe("planning");
  for (const player of engine.getState().players) {
    buyAndDeploy(engine, player.playerId, 0);
  }
  return playToEnd(engine);
}

function snapshotLiveMatch(engine: ReturnType<typeof createTestEngine>) {
  return {
    hash: engine.hashState(),
    serialized: engine.serialize(),
    state: engine.getState(),
    events: engine.getEvents(),
    pending: engine.getPendingCombats(),
    replay: engine.getReplay(),
  };
}

describe("replay recording and combat inspection", () => {
  it("records seed, events, damage dealt, healing, and survivors for finished fights", () => {
    const engine = playDeployedMatch("inspect-seed", "match-inspect");
    const replay = recordMatchReplay(engine);

    expect(replay.seed).toBe("inspect-seed");
    expect(replay.events.length).toBeGreaterThan(0);
    expect(replay.combats.length).toBeGreaterThan(0);
    expect(replay.finalStateHash).toBe(engine.hashState());

    for (const combat of replay.combats) {
      expect(combat.seed.length).toBeGreaterThan(0);
      expect(combat.inspection.seed).toBe(combat.seed);
      expect(combat.inspection.events.length).toBeGreaterThan(0);
      expect(combat.inspection.totalDamageDealt).toBeGreaterThanOrEqual(0);
      expect(combat.inspection.totalHealing).toBe(0);
      expect(combat.inspection.healing).toEqual([]);
      expect(combat.inspection.survivors).toEqual(combat.result.survivingUnits);
      expect(combat.inspection.finalStateHash).toBe(combat.result.finalStateHash);
      expect(combat.input).not.toBeNull();
      expect(combat.input?.seed).toBe(combat.seed);
    }

    const damaging = replay.combats.filter((combat) => combat.inspection.totalDamageDealt > 0);
    expect(damaging.length).toBeGreaterThan(0);
    const surviving = replay.combats.filter((combat) => combat.inspection.survivors.length > 0);
    expect(surviving.length).toBeGreaterThan(0);
  });

  it("replays the same seed and inputs to the original final state hash", () => {
    const engine = playDeployedMatch("replay-equality-seed", "match-replay-equality");
    const originalHash = engine.hashState();
    const replay = recordMatchReplay(engine);

    const replayedMatch = replayMatch(
      { ...TEST_MATCH, seed: "ignored-request-seed", matchId: "match-replay-equality" },
      replay,
    );
    expect(replayedMatch.getState().phase).toBe("final_results");
    expect(replayedMatch.hashState()).toBe(originalHash);
    expect(replay.finalStateHash).toBe(originalHash);

    for (const combat of replay.combats) {
      const replayedCombat = replayRecordedCombat(combat);
      expect(replayedCombat.finalStateHash).toBe(combat.result.finalStateHash);
      expect(inspectReplayedCombat(combat).finalStateHash).toBe(combat.inspection.finalStateHash);
    }
  });

  it("leaves live match state unchanged during inspection", () => {
    const engine = createTestEngine({ seed: "inspect-live-seed", matchId: "match-inspect-live" });
    engine.startFromLobby();
    driveUntil(engine, (current) => current.getState().clock.roundIndex >= 2);

    const before = snapshotLiveMatch(engine);
    const inspection = inspectMatch(engine);
    const recorded = recordMatchReplay(engine);
    const after = snapshotLiveMatch(engine);

    expect(inspection.seed).toBe("inspect-live-seed");
    expect(inspection.stateHash).toBe(before.hash);
    expect(inspection.combats.length).toBeGreaterThan(0);
    expect(recorded.liveStateHash).toBe(before.hash);
    expect(after.hash).toBe(before.hash);
    expect(after.serialized).toBe(before.serialized);
    expect(after.state).toEqual(before.state);
    expect(after.events).toEqual(before.events);
    expect(after.pending).toEqual(before.pending);
    expect(after.replay).toEqual(before.replay);

    const firstCombat = inspection.combats[0];
    if (firstCombat === undefined) {
      throw new Error("Expected at least one inspected combat.");
    }
    const mutableSurvivors = firstCombat.survivors as typeof firstCombat.survivors extends readonly (infer T)[]
      ? T[]
      : never;
    const mutableEvents = firstCombat.events as unknown[];
    mutableSurvivors.splice(0, mutableSurvivors.length);
    mutableEvents.splice(0, mutableEvents.length);
    expect(engine.hashState()).toBe(before.hash);
    expect(engine.getState()).toEqual(before.state);
  });

  it("sums healing from recorded combat events without changing the source result", () => {
    const result = {
      winner: "attacker" as const,
      durationTicks: 4,
      survivingUnits: [],
      events: [
        { type: "combat_started", tick: 0, seed: "heal-seed" },
        {
          type: "healing_applied",
          tick: 2,
          sourceId: "unit-1",
          amount: 12,
        },
        {
          type: "healing_applied",
          tick: 3,
          sourceId: "unit-1",
          amount: 5,
        },
      ],
      statistics: { ticks: 4, damageByUnit: { "unit-1": 9 } },
      playerDamage: 1,
      finalStateHash: "heal-hash",
    };
    const before = JSON.stringify(result);
    const inspection = inspectCombatResult("heal-combat", result, "fallback-seed");
    expect(JSON.stringify(result)).toBe(before);
    expect(inspection.seed).toBe("heal-seed");
    expect(inspection.totalHealing).toBe(17);
    expect(inspection.healing).toEqual([{ unitId: "unit-1", amount: 17 }]);
    expect(inspection.totalDamageDealt).toBe(9);
  });
});
