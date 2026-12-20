import {
  CINDERWELL_ROSTER_COMBAT_STATS,
  CINDERWELL_ROSTER_PACK,
  CINDERWELL_ROSTER_PACK_ID,
} from "@cinderwell/content";
import { describe, expect, it } from "vitest";

import { asPlayerId } from "../src/ids.js";
import { MatchEngine } from "../src/match/engine.js";
import { describePveEncounter } from "../src/progression/pve.js";
import { commandBase, createTestEngine, driveUntil } from "./helpers.js";

function createRosterEngine(seed: string): MatchEngine {
  return MatchEngine.create({
    seed,
    matchId: `roster-${seed}`,
    contentPackId: CINDERWELL_ROSTER_PACK_ID,
    contentPack: CINDERWELL_ROSTER_PACK,
    combatStatsByChampionId: CINDERWELL_ROSTER_COMBAT_STATS,
  });
}

function chooseOpening(engine: MatchEngine, optionId?: string): void {
  const encounter = engine.getProgressionSnapshot().openingEncounter;
  if (encounter === null) {
    throw new Error("Opening encounter is missing.");
  }
  const chosen = optionId ?? encounter.optionIds[0];
  if (chosen === undefined) {
    throw new Error("Opening encounter has no options.");
  }
  for (let index = 1; index <= 8; index += 1) {
    const ack = engine.applyCommand({
      ...commandBase(engine, `p${index}`, 0, `open-${index}`),
      type: "choose_encounter_option",
      optionId: chosen,
    });
    expect(ack.accepted).toBe(true);
  }
}

describe("match progression systems", () => {
  it("blocks on an opening encounter until every living player chooses through the command path", () => {
    const engine = createTestEngine({ seed: "opening-choice", matchId: "match-opening" });
    engine.startFromLobby();
    expect(engine.getState().phase).toBe("opening_encounter");
    const encounter = engine.getProgressionSnapshot().openingEncounter;
    expect(encounter).not.toBeNull();
    const rejected = engine.applyCommand({
      ...commandBase(engine, "p1", 0, "bad-open"),
      type: "choose_encounter_option",
      optionId: "not-an-option",
    });
    expect(rejected.accepted).toBe(false);
    const goldBefore = engine.getState().players[0]?.gold ?? 0;
    chooseOpening(engine);
    expect(engine.getState().phase).toBe("planning");
    expect(engine.getState().players[0]?.encounterState.completedEncounterIds.length).toBe(1);
    expect((engine.getState().players[0]?.gold ?? 0) >= goldBefore).toBe(true);
  });

  it("uses distinct PvE enemy types across stage openings and finales", () => {
    expect(describePveEncounter("1-2", 1, 2).spawns[0]?.enemyTypeId).toBe("cinderwell-pve-ashmote");
    expect(describePveEncounter("2-7", 2, 7).spawns.some((spawn) => spawn.enemyTypeId === "cinderwell-pve-claycoil")).toBe(
      true,
    );
    expect(describePveEncounter("3-7", 3, 7).spawns.some((spawn) => spawn.enemyTypeId === "cinderwell-pve-cinderfang")).toBe(
      true,
    );
    const engine = createTestEngine({ seed: "pve-types", matchId: "match-pve" });
    engine.startFromLobby();
    engine.skipOpeningEncounter();
    engine.endPlanning();
    expect(engine.getReplay().combatResults.length).toBeGreaterThan(0);
    expect(engine.getProgressionSnapshot().pveEncounterId).toBe("cinderwell-pve-1-2");
    expect(engine.getState().players[0]?.combatHistory.some((entry) => entry.outcome === "pve")).toBe(true);
  });

  it("awards labelled PvE loot after a minion round", () => {
    const engine = createTestEngine({ seed: "pve-loot", matchId: "match-loot" });
    engine.startFromLobby();
    engine.skipOpeningEncounter();
    for (const player of engine.getState().players) {
      const unit = engine.grantUnit(player.playerId, "cinderwell-ashling");
      const moved = engine.applyCommand({
        commandId: `${player.playerId}-loot-deploy`,
        matchId: engine.getState().matchId,
        playerId: player.playerId,
        sequence: 0,
        type: "move_unit",
        unitInstanceId: unit.instanceId,
        destination: { kind: "board", hex: { q: 3, r: 2 } },
      });
      expect(moved.accepted).toBe(true);
    }
    engine.endPlanning();
    expect(engine.getState().phase).toBe("planning");
    const phases = engine
      .getEvents()
      .filter((event) => event.type === "phase_changed")
      .map((event) => (event.type === "phase_changed" ? event.payload.to : ""));
    expect(phases).toContain("loot");
    expect(
      engine.getState().players.every(
        (player) => engine.getProgressionSnapshot().players[player.playerId]?.lastLootGold !== undefined,
      ),
    ).toBe(true);
  });

  it("hides locked unlockables, then unlocks Tidehook from a real board condition", () => {
    const engine = createRosterEngine("unlock-tidehook");
    engine.startFromLobby();
    engine.skipOpeningEncounter();
    const player = engine.getState().players[0];
    expect(player?.shop.offers.some((offer) => offer.championId === "cinderwell-tidehook")).toBe(false);
    expect(player?.unlockProgress.unlockedChampionIds).toEqual([]);

    const first = engine.grantUnit(asPlayerId("p1"), "cinderwell-glasskip");
    const second = engine.grantUnit(asPlayerId("p1"), "cinderwell-foamstep");
    expect(
      engine.applyCommand({
        ...commandBase(engine, "p1", 0, "place-glasskip"),
        type: "move_unit",
        unitInstanceId: first.instanceId,
        destination: { kind: "board", hex: { q: 0, r: 0 } },
      }).accepted,
    ).toBe(true);
    expect(
      engine.applyCommand({
        ...commandBase(engine, "p1", 1, "place-foamstep"),
        type: "move_unit",
        unitInstanceId: second.instanceId,
        destination: { kind: "board", hex: { q: 1, r: 0 } },
      }).accepted,
    ).toBe(true);
    const unlocked = engine.getState().players.find((entry) => entry.playerId === "p1");
    expect(unlocked?.unlockProgress.unlockedChampionIds).toContain("cinderwell-tidehook");

    const refreshed = engine.applyCommand({
      ...commandBase(engine, "p1", 2, "unlock-reroll"),
      type: "refresh_shop",
    });
    expect(refreshed.accepted).toBe(true);
    const shop = engine.getState().players.find((entry) => entry.playerId === "p1")?.shop;
    expect(shop?.offers.some((offer) => offer.championId === "cinderwell-tidehook")).toBe(true);
  });

  it("runs an interactive shared draft through draft_pick and keeps offers exclusive", () => {
    const engine = createRosterEngine("draft-picks");
    driveUntil(
      engine,
      (current) => current.getState().phase === "shared_draft",
      200,
    );
    expect(engine.getState().phase).toBe("shared_draft");
    const draft = engine.getProgressionSnapshot().sharedDraft;
    expect(draft).not.toBeNull();
    expect((draft?.offers.length ?? 0) >= 8).toBe(true);
    expect(draft?.releasedPlayerIds).toHaveLength(2);

    const blocked = engine.applyCommand({
      ...commandBase(engine, "p3", 0, "early-pick"),
      type: "draft_pick",
      offerIndex: 0,
    });
    expect(blocked.accepted).toBe(false);

    const firstPicker = draft?.releasedPlayerIds[0];
    const secondPicker = draft?.releasedPlayerIds[1];
    if (firstPicker === undefined || secondPicker === undefined) {
      throw new Error("Draft did not release a pair.");
    }
    expect(
      engine.applyCommand({
        ...commandBase(engine, firstPicker, 0, "pick-a"),
        type: "draft_pick",
        offerIndex: 0,
      }).accepted,
    ).toBe(true);
    const taken = engine.applyCommand({
      ...commandBase(engine, secondPicker, 0, "pick-taken"),
      type: "draft_pick",
      offerIndex: 0,
    });
    expect(taken.accepted).toBe(false);
    expect(
      engine.applyCommand({
        ...commandBase(engine, secondPicker, 0, "pick-b"),
        type: "draft_pick",
        offerIndex: 1,
      }).accepted,
    ).toBe(true);

    engine.skipSharedDraft();
    expect(engine.getState().phase).toBe("planning");
    const picker = engine.getState().players.find((player) => player.playerId === firstPicker);
    expect((picker?.bench.length ?? 0) + (picker?.board.length ?? 0)).toBeGreaterThan(0);
  });
});
