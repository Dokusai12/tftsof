import { describe, expect, it } from "vitest";

import { MATCH_ASSUMPTIONS } from "../src/assumptions.js";
import { asPlayerId } from "../src/ids.js";
import {
  SLICE_CHAMPION_A,
  SLICE_CHAMPION_B,
  commandBase,
  createTestEngine,
  readyCommand,
} from "./helpers.js";

describe("command validation", () => {
  it("accepts ready in lobby and starts once every player is ready", () => {
    const engine = createTestEngine();
    for (let index = 1; index <= 8; index += 1) {
      const ack = engine.applyCommand(readyCommand(engine, `p${index}`, 0, `ready-${index}`));
      expect(ack.accepted).toBe(true);
    }
    expect(engine.getState().phase).toBe("opening_encounter");
  });

  it("rejects invalid, duplicate, and out-of-phase commands without corrupting match state", () => {
    const engine = createTestEngine();
    const before = engine.hashState();

    const invalid = engine.applyCommand({ type: "ready" });
    expect(invalid.accepted).toBe(false);

    const unknown = engine.applyCommand({
      ...commandBase(engine, "missing-player", 0, "unknown-player"),
      type: "ready",
    });
    expect(unknown.accepted).toBe(false);
    expect(unknown.reason).toMatch(/not in this match/i);

    const first = engine.applyCommand(readyCommand(engine, "p1", 0, "dup-ready"));
    expect(first.accepted).toBe(true);
    const afterReady = engine.hashState();
    const duplicate = engine.applyCommand(readyCommand(engine, "p1", 0, "dup-ready"));
    expect(duplicate.accepted).toBe(false);
    expect(duplicate.reason).toMatch(/Duplicate/i);
    expect(engine.hashState()).toBe(afterReady);

    const buy = engine.applyCommand({
      ...commandBase(engine, "p1", 1, "buy-lobby"),
      type: "buy_unit",
      shopSlotIndex: 0,
    });
    expect(buy.accepted).toBe(false);
    expect(engine.getState().players[0]?.gold).toBe(MATCH_ASSUMPTIONS.startingGold);
    expect(engine.hashState()).toBe(afterReady);
    expect(before).not.toBe(afterReady);
  });

  it("moves and swaps units during planning and rejects illegal destinations", () => {
    const engine = createTestEngine();
    engine.startFromLobby();
    engine.skipOpeningEncounter();
    const playerId = asPlayerId("p1");
    const first = engine.grantUnit(playerId, SLICE_CHAMPION_A);
    const second = engine.grantUnit(playerId, SLICE_CHAMPION_B);
    const sequence = { p1: 0 };

    const toBoard = engine.applyCommand({
      ...commandBase(engine, "p1", sequence.p1, "move-board"),
      type: "move_unit",
      unitInstanceId: first.instanceId,
      destination: { kind: "board", hex: { q: 0, r: 0 } },
    });
    sequence.p1 += 1;
    expect(toBoard.accepted).toBe(true);

    const occupied = engine.applyCommand({
      ...commandBase(engine, "p1", sequence.p1, "move-occupied"),
      type: "move_unit",
      unitInstanceId: second.instanceId,
      destination: { kind: "board", hex: { q: 0, r: 0 } },
    });
    expect(occupied.accepted).toBe(false);

    const badHex = engine.applyCommand({
      ...commandBase(engine, "p1", sequence.p1, "move-bad-hex"),
      type: "move_unit",
      unitInstanceId: second.instanceId,
      destination: { kind: "board", hex: { q: 99, r: 0 } },
    });
    expect(badHex.accepted).toBe(false);

    const swap = engine.applyCommand({
      ...commandBase(engine, "p1", sequence.p1, "swap-units"),
      type: "swap_units",
      firstUnitInstanceId: first.instanceId,
      secondUnitInstanceId: second.instanceId,
    });
    expect(swap.accepted).toBe(true);
    const player = engine.getState().players.find((entry) => entry.playerId === playerId);
    expect(player?.board.some((unit) => unit.instanceId === second.instanceId)).toBe(true);
    expect(player?.bench.some((unit) => unit.instanceId === first.instanceId)).toBe(true);
  });

  it("rerolls the shop through the economy package and spends labelled gold", () => {
    const engine = createTestEngine();
    engine.startFromLobby();
    engine.skipOpeningEncounter();
    const before = engine.getState().players[0];
    expect(before?.shop.offers.some((offer) => offer.championId !== null)).toBe(true);
    const gold = before?.gold ?? 0;
    const ack = engine.applyCommand({
      ...commandBase(engine, "p1", 0, "refresh-1"),
      type: "refresh_shop",
    });
    expect(ack.accepted).toBe(true);
    expect(engine.getState().players[0]?.gold).toBe(gold - 2);
  });
});
