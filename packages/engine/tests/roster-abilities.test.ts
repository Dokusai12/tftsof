import { CINDERWELL_ROSTER_PACK, CINDERWELL_ROSTER_PACK_ID } from "@cinderwell/content";
import { describe, expect, it } from "vitest";

import { createMatchEngine } from "../src/index.js";
import { championAbilityCoverage } from "../src/combat/ability-config.js";

const ROSTER_STATS = Object.fromEntries(
  CINDERWELL_ROSTER_PACK.champions.map((champion) => [
    champion.id,
    {
      maxHealth: 520,
      attackDamage: 48,
      armor: 18,
      attackRange: 1,
      attackIntervalTicks: 20,
      moveIntervalTicks: 8,
    },
  ]),
);

describe("roster ability combat wiring", () => {
  it("calls a supported roster handler and skips an unsupported one", () => {
    const coverage = championAbilityCoverage(CINDERWELL_ROSTER_PACK.champions);
    expect(coverage.find((entry) => entry.championId === "cinderwell-wicklet")?.calledByCombat).toBe(true);
    expect(coverage.find((entry) => entry.championId === "cinderwell-brasslet")?.calledByCombat).toBe(false);

    const engine = createMatchEngine({
      seed: "roster-ability-seed",
      contentPackId: CINDERWELL_ROSTER_PACK_ID,
      contentPack: CINDERWELL_ROSTER_PACK,
      combatStatsByChampionId: ROSTER_STATS,
    });
    engine.startFromLobby();
    engine.grantUnit("p1", "cinderwell-wicklet", 1);
    engine.grantUnit("p2", "cinderwell-brasslet", 1);
    const wicklet = engine.getState().players.find((player) => player.playerId === "p1")?.bench[0];
    const brasslet = engine.getState().players.find((player) => player.playerId === "p2")?.bench[0];
    expect(wicklet).toBeDefined();
    expect(brasslet).toBeDefined();
    engine.applyCommand({
      commandId: "p1-move",
      matchId: engine.getState().matchId,
      playerId: "p1",
      sequence: 0,
      type: "move_unit",
      unitInstanceId: wicklet?.instanceId ?? "",
      destination: { kind: "board", hex: { q: 3, r: 2 } },
    });
    engine.applyCommand({
      commandId: "p2-move",
      matchId: engine.getState().matchId,
      playerId: "p2",
      sequence: 0,
      type: "move_unit",
      unitInstanceId: brasslet?.instanceId ?? "",
      destination: { kind: "board", hex: { q: 3, r: 2 } },
    });
    for (const player of engine.getState().players) {
      engine.applyCommand({
        commandId: `${player.playerId}-ready`,
        matchId: engine.getState().matchId,
        playerId: player.playerId,
        sequence: player.playerId === "p1" || player.playerId === "p2" ? 1 : 0,
        type: "ready",
      });
    }
    const events = engine.getReplay().combatResults.flatMap((entry) => entry.result.events);
    const casts = events.filter(
      (event) =>
        event !== null &&
        typeof event === "object" &&
        "type" in event &&
        (event as { type: string }).type === "ability_cast",
    ) as Array<{ handlerId?: string; tick?: number; unitId?: string }>;
    expect(casts.some((event) => event.handlerId === "cinderwell.wicklet.sparkwick")).toBe(true);
    expect(casts.some((event) => event.handlerId === "cinderwell.brasslet.plateclick")).toBe(false);
    expect(
      casts.some(
        (event) =>
          event.unitId === wicklet?.instanceId && event.handlerId === "cinderwell.combat.default_strike",
      ),
    ).toBe(false);
    expect(casts.some((event) => event.unitId === brasslet?.instanceId)).toBe(false);

    const wickletCast = casts.find((event) => event.handlerId === "cinderwell.wicklet.sparkwick");
    expect(wickletCast).toBeDefined();
    expect(wickletCast?.unitId).toBe(wicklet?.instanceId);
    const sparkwickHit = events.find(
      (event) =>
        event !== null &&
        typeof event === "object" &&
        "type" in event &&
        (event as { type: string }).type === "damage_applied" &&
        (event as { sourceId?: string }).sourceId === wickletCast?.unitId &&
        (event as { tick?: number }).tick === wickletCast?.tick &&
        (event as { rawDamage?: number }).rawDamage === 90 &&
        (event as { damageType?: string }).damageType === "physical",
    );
    expect(sparkwickHit).toBeDefined();
  });

  it("calls a dash handler and a summon handler from the roster catalogue", () => {
    const coverage = championAbilityCoverage(CINDERWELL_ROSTER_PACK.champions);
    expect(coverage.find((entry) => entry.championId === "cinderwell-foamstep")?.calledByCombat).toBe(true);
    expect(coverage.find((entry) => entry.championId === "cinderwell-glasskip")?.calledByCombat).toBe(true);

    const engine = createMatchEngine({
      seed: "roster-dash-summon-seed",
      contentPackId: CINDERWELL_ROSTER_PACK_ID,
      contentPack: CINDERWELL_ROSTER_PACK,
      combatStatsByChampionId: ROSTER_STATS,
    });
    engine.startFromLobby();
    engine.grantUnit("p1", "cinderwell-foamstep", 1);
    engine.grantUnit("p2", "cinderwell-glasskip", 1);
    const foamstep = engine.getState().players.find((player) => player.playerId === "p1")?.bench[0];
    const glasskip = engine.getState().players.find((player) => player.playerId === "p2")?.bench[0];
    expect(foamstep).toBeDefined();
    expect(glasskip).toBeDefined();
    engine.applyCommand({
      commandId: "p1-move",
      matchId: engine.getState().matchId,
      playerId: "p1",
      sequence: 0,
      type: "move_unit",
      unitInstanceId: foamstep?.instanceId ?? "",
      destination: { kind: "board", hex: { q: 3, r: 2 } },
    });
    engine.applyCommand({
      commandId: "p2-move",
      matchId: engine.getState().matchId,
      playerId: "p2",
      sequence: 0,
      type: "move_unit",
      unitInstanceId: glasskip?.instanceId ?? "",
      destination: { kind: "board", hex: { q: 3, r: 2 } },
    });
    for (const player of engine.getState().players) {
      engine.applyCommand({
        commandId: `${player.playerId}-ready`,
        matchId: engine.getState().matchId,
        playerId: player.playerId,
        sequence: player.playerId === "p1" || player.playerId === "p2" ? 1 : 0,
        type: "ready",
      });
    }
    const events = engine.getReplay().combatResults.flatMap((entry) => entry.result.events);
    const casts = events.filter(
      (event) =>
        event !== null &&
        typeof event === "object" &&
        "type" in event &&
        (event as { type: string }).type === "ability_cast",
    ) as Array<{ handlerId?: string }>;
    expect(casts.some((event) => event.handlerId === "cinderwell.foamstep.undertow")).toBe(true);
    expect(casts.some((event) => event.handlerId === "cinderwell.glasskip.shardseed")).toBe(true);
    expect(
      events.some(
        (event) =>
          event !== null &&
          typeof event === "object" &&
          "type" in event &&
          (event as { type: string }).type === "unit_relocated",
      ),
    ).toBe(true);
    expect(
      events.some(
        (event) =>
          event !== null &&
          typeof event === "object" &&
          "type" in event &&
          (event as { type: string }).type === "unit_summoned",
      ),
    ).toBe(true);
  });
});
