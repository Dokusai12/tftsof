import { describe, expect, it } from "vitest";

import { MATCH_ASSUMPTIONS } from "../src/assumptions.js";
import {
  PLAYER_DAMAGE_VERIFICATION,
  matchPlayerDamage,
} from "../src/combat/player-damage.js";
import type { MatchEngine } from "../src/match/engine.js";
import { createTestEngine, playToEnd } from "./helpers.js";

describe("match termination", () => {
  it("terminates an eight-player match in final_results", () => {
    const engine = playToEnd(createTestEngine({ seed: "termination-seed", matchId: "match-term" }));
    const state = engine.getState();
    expect(state.phase).toBe("final_results");
    expect(state.clock.roundIndex).toBeLessThanOrEqual(MATCH_ASSUMPTIONS.maxRounds);
    expect(state.winnerId).not.toBeNull();
    expect(engine.getEvents().some((event) => event.type === "match_completed")).toBe(true);
  });

  it("does not remain blocked after simulated combat resolves", () => {
    const engine = createTestEngine({ seed: "termination-progress", matchId: "match-progress" });
    engine.startFromLobby();
    let sawCombat = false;
    for (let step = 0; step < 30; step += 1) {
      engine.runUntilBlocked();
      const phase = engine.getState().phase;
      if (phase === "planning") {
        engine.endPlanning();
        sawCombat = engine.getReplay().combatResults.length > 0 || sawCombat;
        expect(engine.getState().phase).not.toBe("combat");
        expect(engine.getState().phase).not.toBe("initial_pve");
      }
    }
    expect(sawCombat).toBe(true);
  });

  it("rejects a predetermined combat winner", () => {
    const engine = createTestEngine({ seed: "reject-fixture", matchId: "match-reject" });
    engine.startFromLobby();
    expect(() =>
      engine.submitCombatResult("nope", {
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

  it("labels unverified player-damage rules and applies the stage table", () => {
    expect(PLAYER_DAMAGE_VERIFICATION.minimumOneDamage).toBe("unverified");
    expect(PLAYER_DAMAGE_VERIFICATION.timeoutBothLose).toBe("unverified");
    expect(PLAYER_DAMAGE_VERIFICATION.pveLossDamage).toBe("unverified");
    expect(PLAYER_DAMAGE_VERIFICATION.costOrStarSurvivorDamage).toBe("unverified");
    expect(matchPlayerDamage("1-2", 3)).toBe(3);
    expect(matchPlayerDamage("2-1", 3)).toBe(5);
    expect(matchPlayerDamage("8-1", 2)).toBe(152);
  });

  it("ends a seeded match with one player remaining before the safety cap", () => {
    const engine = createTestEngine({
      seed: "cinderwell-last-standing",
      matchId: "match-last-standing",
    });
    engine.startFromLobby();
    const sequences = new Map<string, number>();
    for (let step = 0; step < 200; step += 1) {
      engine.runUntilBlocked();
      const state = engine.getState();
      if (state.phase === "final_results") {
        break;
      }
      expect(state.phase).toBe("planning");
      for (const player of state.players) {
        if (player.eliminated) {
          continue;
        }
        const next = buyAndDeploy(engine, player.playerId, sequences.get(player.playerId) ?? 0);
        sequences.set(player.playerId, next);
      }
      engine.endPlanning();
    }

    const state = engine.getState();
    const living = state.players.filter((player) => !player.eliminated);
    expect(state.phase).toBe("final_results");
    expect(state.clock.roundIndex).toBeLessThan(MATCH_ASSUMPTIONS.maxRounds - 1);
    expect(living).toHaveLength(1);
    expect(state.winnerId).toBe(living[0]?.playerId);
    expect(living[0]?.placement).toBe(1);
    const placements = state.players.map((player) => player.placement);
    expect(placements.every((placement) => placement !== null)).toBe(true);
    expect(new Set(placements).size).toBe(8);
    expect(state.players.filter((player) => player.eliminated)).toHaveLength(7);
  });
});

function buyAndDeploy(engine: MatchEngine, playerId: string, sequence: number): number {
  const player = engine.getState().players.find((entry) => entry.playerId === playerId);
  if (player === undefined || player.eliminated) {
    return sequence;
  }
  let nextSequence = sequence;
  const offer = player.shop.offers.find(
    (entry) =>
      !entry.sold && entry.championId !== null && entry.cost !== null && entry.cost <= player.gold,
  );
  if (offer !== undefined) {
    const bought = engine.applyCommand({
      commandId: `${playerId}-buy-${nextSequence}-${engine.getState().clock.roundIndex}`,
      matchId: engine.getState().matchId,
      playerId,
      sequence: nextSequence,
      type: "buy_unit",
      shopSlotIndex: offer.slotIndex,
    });
    if (bought.accepted) {
      nextSequence += 1;
    }
  }

  while (true) {
    const current = engine.getState().players.find((entry) => entry.playerId === playerId);
    if (current === undefined || current.bench.length === 0 || current.board.length >= current.level) {
      break;
    }
    const unit = current.bench[0];
    if (unit === undefined) {
      break;
    }
    const hex = firstOpenHex(current.board);
    if (hex === null) {
      break;
    }
    const moved = engine.applyCommand({
      commandId: `${playerId}-deploy-${nextSequence}-${engine.getState().clock.roundIndex}`,
      matchId: engine.getState().matchId,
      playerId,
      sequence: nextSequence,
      type: "move_unit",
      unitInstanceId: unit.instanceId,
      destination: { kind: "board", hex },
    });
    if (!moved.accepted) {
      break;
    }
    nextSequence += 1;
  }
  return nextSequence;
}

function firstOpenHex(
  board: readonly { hex: { q: number; r: number } | null }[],
): { q: number; r: number } | null {
  const used = new Set(
    board.filter((unit) => unit.hex !== null).map((unit) => `${unit.hex?.q},${unit.hex?.r}`),
  );
  for (let r = 0; r < 4; r += 1) {
    for (let q = 0; q < 7; q += 1) {
      if (!used.has(`${q},${r}`)) {
        return { q, r };
      }
    }
  }
  return null;
}
