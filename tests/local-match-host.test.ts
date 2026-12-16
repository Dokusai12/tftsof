import { describe, expect, it } from "vitest";

import { LocalMatchHost, HUMAN_PLAYER_ID } from "../apps/client/src/local-match/host.js";
import { createCombatPlayback, findHumanCombat } from "../apps/client/src/local-match/combat-playback.js";

describe("local match host", () => {
  it("starts a real engine match and lets the human buy and deploy through commands", () => {
    const host = new LocalMatchHost();
    const started = host.start("local-host-seed");
    expect(started.phase).toBe("planning");
    expect(started.players).toHaveLength(8);
    const human = started.players.find((player) => player.playerId === HUMAN_PLAYER_ID);
    expect(human?.gold).toBe(4);
    expect(human?.shop.offers).toHaveLength(5);

    const offer = human?.shop.offers.find(
      (entry) => !entry.sold && entry.championId !== null && entry.cost !== null && entry.cost <= (human.gold ?? 0),
    );
    expect(offer).toBeDefined();
    const bought = host.issueHuman({ type: "buy_unit", shopSlotIndex: offer?.slotIndex ?? 0 });
    expect(bought.accepted).toBe(true);

    const afterBuy = host.getState().players.find((player) => player.playerId === HUMAN_PLAYER_ID);
    const unit = afterBuy?.bench[0];
    expect(unit).toBeDefined();
    const moved = host.issueHuman({
      type: "move_unit",
      unitInstanceId: unit?.instanceId ?? "",
      destination: { kind: "board", hex: { q: 3, r: 2 } },
    });
    expect(moved.accepted).toBe(true);
    expect(host.getState().players.find((player) => player.playerId === HUMAN_PLAYER_ID)?.board).toHaveLength(1);

    const locked = host.issueHuman({ type: "set_shop_lock", locked: true });
    expect(locked.accepted).toBe(true);
    const unlocked = host.issueHuman({ type: "set_shop_lock", locked: false });
    expect(unlocked.accepted).toBe(true);
  });

  it("plays placeholder opponents with legal commands and follows the simulated combat result", () => {
    const host = new LocalMatchHost();
    host.start("local-host-combat-seed");
    const human = host.getState().players.find((player) => player.playerId === HUMAN_PLAYER_ID);
    const offer = human?.shop.offers.find(
      (entry) => !entry.sold && entry.cost !== null && entry.cost <= (human.gold ?? 0),
    );
    expect(offer).toBeDefined();
    expect(host.issueHuman({ type: "buy_unit", shopSlotIndex: offer?.slotIndex ?? 0 }).accepted).toBe(true);
    const unit = host.getState().players.find((player) => player.playerId === HUMAN_PLAYER_ID)?.bench[0];
    expect(
      host.issueHuman({
        type: "move_unit",
        unitInstanceId: unit?.instanceId ?? "",
        destination: { kind: "board", hex: { q: 2, r: 1 } },
      }).accepted,
    ).toBe(true);

    const capture = host.fight();
    expect(capture.playback).not.toBeNull();
    expect(capture.playback?.result.finalStateHash.length).toBeGreaterThan(0);
    expect(capture.playback?.result.events.length).toBeGreaterThan(0);
    expect(host.getState().phase).toBe("planning");
    expect(host.getState().clock.roundIndex).toBeGreaterThan(capture.snapshot.clock.roundIndex);

    const replayCombat = findHumanCombat(host.getEngine().getReplay().combatResults, HUMAN_PLAYER_ID);
    expect(replayCombat?.result.winner).toBe(capture.playback?.result.winner);
    expect(replayCombat?.result.finalStateHash).toBe(capture.playback?.result.finalStateHash);

    const rebuilt = createCombatPlayback(capture.snapshot, replayCombat!, HUMAN_PLAYER_ID);
    expect(rebuilt.units.length).toBeGreaterThan(0);
    expect(host.opponentDisclaimer()).toMatch(/not the finished strategic AI/i);
  });
});
