import { describe, expect, it } from "vitest";

import { LocalMatchHost, HUMAN_PLAYER_ID } from "../apps/client/src/local-match/host.js";
import { createCombatPlayback, findHumanCombat } from "../apps/client/src/local-match/combat-playback.js";
import { championAbilityCoverage } from "@cinderwell/engine";
import { CINDERWELL_ROSTER_PACK } from "@cinderwell/content";

describe("local match host", () => {
  it("starts a real engine match and lets the human buy and deploy through commands", () => {
    const host = new LocalMatchHost();
    const started = host.start("local-host-seed");
    expect(started.phase).toBe("planning");
    expect(started.players).toHaveLength(8);
    expect(host.content.usedRosterPack).toBe(true);
    expect(started.contentPackId).toBe("cinderwell-roster");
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
    expect(unit?.championId.startsWith("cinderwell-")).toBe(true);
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

  it("plays strategic AI opponents with legal commands and follows the simulated combat result", () => {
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

    const opponent = host.getState().players.find((player) => player.playerId === "p2");
    expect((opponent?.board.length ?? 0) + (opponent?.bench.length ?? 0)).toBeGreaterThan(0);

    const replayCombat = findHumanCombat(host.getEngine().getReplay().combatResults, HUMAN_PLAYER_ID);
    expect(replayCombat?.result.winner).toBe(capture.playback?.result.winner);
    expect(replayCombat?.result.finalStateHash).toBe(capture.playback?.result.finalStateHash);

    const rebuilt = createCombatPlayback(capture.snapshot, replayCombat!, HUMAN_PLAYER_ID);
    expect(rebuilt.units.length).toBeGreaterThan(0);
    expect(host.opponentDisclaimer()).toMatch(/packages\/ai/i);
  });

  it("records which roster handlers combat can call", () => {
    const coverage = championAbilityCoverage(CINDERWELL_ROSTER_PACK.champions);
    expect(coverage).toHaveLength(94);
    expect(coverage.some((entry) => entry.handlerId === "cinderwell.wicklet.sparkwick" && entry.calledByCombat)).toBe(
      true,
    );
    expect(coverage.some((entry) => entry.handlerId === "cinderwell.foamstep.undertow" && entry.calledByCombat)).toBe(
      true,
    );
    expect(coverage.some((entry) => entry.handlerId === "cinderwell.brasslet.plateclick" && !entry.calledByCombat)).toBe(
      true,
    );
  });

  it("casts a roster handler during a local match fight when combat can apply it", () => {
    const host = new LocalMatchHost();
    host.start("cinderwell-local-slice");
    const human = host.getState().players.find((player) => player.playerId === HUMAN_PLAYER_ID);
    const offer = human?.shop.offers.find((entry) => entry.championId === "cinderwell-sunmote");
    expect(offer).toBeDefined();
    expect(host.issueHuman({ type: "buy_unit", shopSlotIndex: offer?.slotIndex ?? 0 }).accepted).toBe(true);
    const unit = host.getState().players.find((player) => player.playerId === HUMAN_PLAYER_ID)?.bench[0];
    expect(unit?.championId).toBe("cinderwell-sunmote");
    expect(
      host.issueHuman({
        type: "move_unit",
        unitInstanceId: unit?.instanceId ?? "",
        destination: { kind: "board", hex: { q: 3, r: 2 } },
      }).accepted,
    ).toBe(true);

    const capture = host.fight();
    expect(capture.playback).not.toBeNull();
    const casts = (capture.playback?.result.events ?? []).filter(
      (event) =>
        event !== null &&
        typeof event === "object" &&
        "type" in event &&
        (event as { type: string }).type === "ability_cast",
    ) as Array<{ handlerId?: string; unitId?: string }>;
    expect(casts.some((event) => event.handlerId === "cinderwell.sunmote.glarebolt" && event.unitId === unit?.instanceId)).toBe(
      true,
    );
    expect(casts.some((event) => event.unitId === unit?.instanceId && event.handlerId === "cinderwell.combat.default_strike")).toBe(
      false,
    );
  });
});
