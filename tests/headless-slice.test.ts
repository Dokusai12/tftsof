import { auditPoolConservation } from "@cinderwell/economy";
import {
  INTERNAL_SLICE_CHAMPIONS,
  INTERNAL_SLICE_DISCLAIMER,
  INTERNAL_SLICE_PACK,
  MATCH_ASSUMPTIONS,
  createMatchEngine,
} from "@cinderwell/engine";
import { championCombatStatsSchema } from "@cinderwell/protocol";
import { describe, expect, it } from "vitest";

function buyAndDeploy(engine: ReturnType<typeof createMatchEngine>, playerId: string, sequence: number): number {
  const player = engine.getState().players.find((entry) => entry.playerId === playerId);
  if (player === undefined) {
    throw new Error(`Missing player ${playerId}`);
  }
  const offer = player.shop.offers.find(
    (entry) => !entry.sold && entry.championId !== null && entry.cost !== null && entry.cost <= player.gold,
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

function runSlice(seed: string) {
  const engine = createMatchEngine({
    seed,
    matchId: `slice-${seed}`,
    contentPackId: INTERNAL_SLICE_PACK.packId,
    contentPack: INTERNAL_SLICE_PACK,
  });
  engine.startFromLobby();
  engine.skipOpeningEncounter();
  expect(engine.getState().phase).toBe("planning");
  expect(engine.getState().players).toHaveLength(8);
  expect(engine.getState().players.every((player) => player.gold === MATCH_ASSUMPTIONS.startingGold)).toBe(
    true,
  );

  for (const player of engine.getState().players) {
    buyAndDeploy(engine, player.playerId, 0);
    const deployed = engine.getState().players.find((entry) => entry.playerId === player.playerId);
    expect(deployed?.board).toHaveLength(1);
    expect(deployed?.board[0]?.hex).toEqual({ q: 3, r: 2 });
  }

  const conservation = auditPoolConservation({
    pool: engine.getState().sharedPool,
    players: engine.getState().players,
    champions: INTERNAL_SLICE_CHAMPIONS,
  });
  expect(conservation.conserved).toBe(true);

  const healthBefore = Object.fromEntries(
    engine.getState().players.map((player) => [player.playerId, player.health]),
  );

  engine.endPlanning();
  expect(engine.getReplay().combatResults.length).toBeGreaterThan(0);
  expect(engine.getState().phase).toBe("planning");
  expect(engine.getState().clock.roundIndex).toBeGreaterThanOrEqual(2);

  while (engine.getState().clock.roundIndex < 5 && engine.getState().phase === "planning") {
    engine.endPlanning();
  }

  const afterCombat = engine.getState();
  const damaged = afterCombat.players.filter(
    (player) => player.health < (healthBefore[player.playerId] ?? player.health),
  );
  expect(damaged.length).toBeGreaterThan(0);
  expect(afterCombat.players.every((player) => player.combatHistory.length >= 2)).toBe(true);
  expect(afterCombat.phase).toBe("planning");
  expect(INTERNAL_SLICE_DISCLAIMER).toContain("Not the Cinderwell release content pack");
  expect(MATCH_ASSUMPTIONS.startingGold).toBe(4);
  expect(engine.getReplay().combatResults.every((entry) => entry.result.finalStateHash.length > 0)).toBe(
    true,
  );
  expect(
    engine.getReplay().combatResults.every((entry) => !entry.result.finalStateHash.startsWith("fixture-")),
  ).toBe(true);

  return {
    hash: engine.hashState(),
    health: afterCombat.players.map((player) => player.health),
    combatHashes: engine.getReplay().combatResults.map((entry) => entry.result.finalStateHash),
  };
}

describe("wave 1 headless slice", () => {
  it("rejects combat stats that are not positive health", () => {
    const parsed = championCombatStatsSchema.safeParse({
      maxHealth: 0,
      attackDamage: 10,
      armor: 0,
      attackRange: 1,
      attackIntervalTicks: 10,
      moveIntervalTicks: 4,
    });
    expect(parsed.success).toBe(false);
  });

  it("lets eight players buy, deploy, simulate combat, take damage, and continue", () => {
    const first = runSlice("headless-slice-seed");
    const second = runSlice("headless-slice-seed");
    expect(second.hash).toBe(first.hash);
    expect(second.health).toEqual(first.health);
    expect(second.combatHashes).toEqual(first.combatHashes);
  });

  it("rejects a predetermined combat winner", () => {
    const engine = createMatchEngine({
      seed: "headless-sim-seed",
      matchId: "slice-sim",
      contentPackId: INTERNAL_SLICE_PACK.packId,
      contentPack: INTERNAL_SLICE_PACK,
    });
    engine.startFromLobby();
    expect(() =>
      engine.submitCombatResult("predetermined", {
        winner: "attacker",
        durationTicks: 1,
        survivingUnits: [],
        events: [],
        statistics: { ticks: 1, damageByUnit: {} },
        playerDamage: 40,
        finalStateHash: "fixture",
      }),
    ).toThrow(/predetermined winner/i);
  });
});
