import { describe, expect, it } from "vitest";

import { simulateCombat } from "../src/index.js";
import { combatInput, eventTypes, unit } from "./helpers.js";

function eventsOfType<T extends { type: string }>(
  events: readonly unknown[],
  type: T["type"],
): T[] {
  return events.filter((event): event is T => {
    return (
      event !== null &&
      typeof event === "object" &&
      "type" in event &&
      (event as { type: string }).type === type
    );
  });
}

const idle = {
  attackDamage: 0,
  maxMana: 0,
  armor: 0,
  attackIntervalTicks: 20,
} as const;

describe("advanced combat rules", () => {
  it("reproduces seeded critical strikes", () => {
    const input = combatInput({
      seed: "crit-seed",
      attacker: [unit("atk-1", { q: 2, r: 3 })],
      defender: [unit("def-1", { q: 2, r: 4 })],
    });
    const config = {
      tickCap: 40,
      overtimeStartTick: 0,
      unitStats: {
        "atk-1": {
          attackDamage: 40,
          armor: 0,
          maxMana: 0,
          critChancePercent: 100,
          critDamagePercent: 200,
          attackIntervalTicks: 8,
        },
        "def-1": { ...idle, maxHealth: 800 },
      },
    };
    const first = simulateCombat(input, config);
    const second = simulateCombat(input, config);
    expect(first.finalStateHash).toBe(second.finalStateHash);
    expect(first.events).toEqual(second.events);
    expect(eventTypes(first.events)).toContain("critical_hit");
  });

  it("deals more damage on a guaranteed critical strike", () => {
    const base = {
      overtimeStartTick: 0,
      tickCap: 4,
      unitStats: {
        "atk-1": {
          attackDamage: 40,
          armor: 0,
          maxMana: 0,
          critChancePercent: 0,
          attackIntervalTicks: 20,
        },
        "def-1": { ...idle, maxHealth: 400 },
      },
    };
    const normal = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 3, r: 3 })],
        defender: [unit("def-1", { q: 3, r: 4 })],
      }),
      base,
    );
    const critical = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 3, r: 3 })],
        defender: [unit("def-1", { q: 3, r: 4 })],
      }),
      {
        ...base,
        unitStats: {
          ...base.unitStats,
          "atk-1": {
            ...base.unitStats["atk-1"],
            critChancePercent: 100,
            critDamagePercent: 200,
          },
        },
      },
    );
    const normalHit = eventsOfType<{
      type: "damage_applied";
      targetId: string;
      rawDamage: number;
    }>(normal.events, "damage_applied").find((event) => event.targetId === "def-1");
    const critHit = eventsOfType<{
      type: "damage_applied";
      targetId: string;
      rawDamage: number;
      critical: boolean;
    }>(critical.events, "damage_applied").find((event) => event.targetId === "def-1");
    expect(normalHit?.rawDamage).toBe(40);
    expect(critHit?.rawDamage).toBe(80);
    expect(critHit?.critical).toBe(true);
  });

  it("delays basic-attack damage until windup completes", () => {
    const result = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 1, r: 3 })],
        defender: [unit("def-1", { q: 1, r: 4 })],
      }),
      {
        tickCap: 8,
        overtimeStartTick: 0,
        unitStats: {
          "atk-1": {
            attackDamage: 20,
            armor: 0,
            maxMana: 0,
            windupTicks: 3,
            attackIntervalTicks: 20,
          },
          "def-1": { ...idle, maxHealth: 300 },
        },
      },
    );
    const windup = eventsOfType<{ type: "attack_windup_started"; tick: number }>(
      result.events,
      "attack_windup_started",
    )[0];
    const hit = eventsOfType<{ type: "damage_applied"; tick: number; targetId: string }>(
      result.events,
      "damage_applied",
    ).find((event) => event.targetId === "def-1");
    expect(windup).toBeDefined();
    expect(hit).toBeDefined();
    expect(hit?.tick).toBe((windup?.tick ?? 0) + 3);
  });

  it("dashes, knockbacks, and teleports through typed ability effects", () => {
    const dash = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 1, r: 3 })],
        defender: [unit("def-1", { q: 4, r: 3 })],
      }),
      {
        tickCap: 3,
        overtimeStartTick: 0,
        abilityHandlers: {
          "test.dash": {
            handlerId: "test.dash",
            range: 8,
            effects: [{ kind: "dash", hexes: 2, target: { kind: "current_target" } }],
          },
        },
        unitStats: {
          "atk-1": {
            maxMana: 10,
            startingMana: 10,
            abilityHandlerId: "test.dash",
            attackDamage: 0,
            attackRange: 1,
          },
          "def-1": { ...idle, maxHealth: 300 },
        },
      },
    );
    expect(eventTypes(dash.events)).toContain("unit_relocated");
    expect(
      eventsOfType<{ type: "unit_relocated"; kind: string; unitId: string }>(
        dash.events,
        "unit_relocated",
      ).some((event) => event.kind === "dash" && event.unitId === "atk-1"),
    ).toBe(true);

    const knockback = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 2, r: 3 })],
        defender: [unit("def-1", { q: 3, r: 3 })],
      }),
      {
        tickCap: 3,
        overtimeStartTick: 0,
        abilityHandlers: {
          "test.knockback": {
            handlerId: "test.knockback",
            effects: [
              { kind: "knockback", hexes: 1, target: { kind: "current_target" } },
            ],
          },
        },
        unitStats: {
          "atk-1": {
            maxMana: 10,
            startingMana: 10,
            abilityHandlerId: "test.knockback",
            attackDamage: 0,
          },
          "def-1": { ...idle, maxHealth: 300 },
        },
      },
    );
    const pushed = eventsOfType<{
      type: "unit_relocated";
      kind: string;
      unitId: string;
      from: { q: number; r: number };
      to: { q: number; r:  number };
    }>(knockback.events, "unit_relocated").find(
      (event) => event.kind === "knockback" && event.unitId === "def-1",
    );
    expect(pushed).toBeDefined();
    expect(pushed?.to).not.toEqual(pushed?.from);

    const teleport = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 0, r: 3 })],
        defender: [unit("def-1", { q: 6, r: 3 })],
      }),
      {
        tickCap: 3,
        overtimeStartTick: 0,
        abilityHandlers: {
          "test.teleport": {
            handlerId: "test.teleport",
            range: 8,
            effects: [
              {
                kind: "teleport",
                destination: { kind: "hex", hex: { q: 5, r: 3 } },
              },
            ],
          },
        },
        unitStats: {
          "atk-1": {
            maxMana: 10,
            startingMana: 10,
            abilityHandlerId: "test.teleport",
            attackDamage: 0,
            attackRange: 1,
          },
          "def-1": { ...idle, maxHealth: 300 },
        },
      },
    );
    const blinked = eventsOfType<{
      type: "unit_relocated";
      kind: string;
      unitId: string;
      to: { q: number; r: number };
    }>(teleport.events, "unit_relocated").find(
      (event) => event.kind === "teleport" && event.unitId === "atk-1",
    );
    expect(blinked?.to).toEqual({ q: 5, r: 3 });
  });

  it("blocks stun and damage when the target is immune", () => {
    const stunned = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 2, r: 3 })],
        defender: [unit("def-1", { q: 2, r: 4 })],
      }),
      {
        tickCap: 4,
        overtimeStartTick: 0,
        abilityHandlers: {
          "test.stun": {
            handlerId: "test.stun",
            effects: [
              {
                kind: "apply_status",
                status: "stun",
                durationTicks: 4,
                target: { kind: "current_target" },
              },
            ],
          },
        },
        unitStats: {
          "atk-1": {
            attackDamage: 0,
            armor: 0,
            maxMana: 10,
            startingMana: 10,
            abilityHandlerId: "test.stun",
          },
          "def-1": {
            ...idle,
            maxHealth: 300,
            startingImmunities: ["stun_immune"],
          },
        },
      },
    );
    expect(eventTypes(stunned.events)).toContain("status_blocked");
    expect(
      eventsOfType<{ type: "action_prevented"; unitId: string }>(
        stunned.events,
        "action_prevented",
      ).some((event) => event.unitId === "def-1"),
    ).toBe(false);

    const damaged = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 2, r: 3 })],
        defender: [unit("def-1", { q: 2, r: 4 })],
      }),
      {
        tickCap: 4,
        overtimeStartTick: 0,
        unitStats: {
          "atk-1": {
            attackDamage: 30,
            armor: 0,
            maxMana: 0,
            attackIntervalTicks: 20,
          },
          "def-1": {
            ...idle,
            maxHealth: 300,
            startingImmunities: ["damage_immune"],
          },
        },
      },
    );
    expect(eventTypes(damaged.events)).toContain("damage_blocked");
    expect(
      eventsOfType<{ type: "damage_applied"; targetId: string }>(
        damaged.events,
        "damage_applied",
      ).some((event) => event.targetId === "def-1"),
    ).toBe(false);
  });

  it("does not acquire an untargetable enemy", () => {
    const result = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 2, r: 3 })],
        defender: [unit("def-1", { q: 2, r: 4 })],
      }),
      {
        tickCap: 10,
        overtimeStartTick: 0,
        unitStats: {
          "atk-1": { attackDamage: 40, armor: 0, maxMana: 0 },
          "def-1": {
            ...idle,
            maxHealth: 300,
            startingImmunities: ["untargetable"],
          },
        },
      },
    );
    expect(
      eventsOfType<{ type: "target_acquired"; unitId: string }>(
        result.events,
        "target_acquired",
      ).some((event) => event.unitId === "atk-1"),
    ).toBe(false);
    expect(result.winner).toBe("draw");
  });

  it("applies damage over time on a fixed interval", () => {
    const result = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 2, r: 3 })],
        defender: [unit("def-1", { q: 2, r: 4 })],
      }),
      {
        tickCap: 8,
        overtimeStartTick: 0,
        abilityHandlers: {
          "test.dot": {
            handlerId: "test.dot",
            effects: [
              {
                kind: "apply_dot",
                damageType: "true",
                amount: 12,
                amountFrom: "flat",
                intervalTicks: 2,
                durationTicks: 6,
                target: { kind: "current_target" },
              },
            ],
          },
        },
        unitStats: {
          "atk-1": {
            attackDamage: 0,
            maxMana: 10,
            startingMana: 10,
            abilityHandlerId: "test.dot",
          },
          "def-1": { ...idle, maxHealth: 300, magicResist: 0 },
        },
      },
    );
    const ticks = eventsOfType<{ type: "dot_ticked"; tick: number }>(
      result.events,
      "dot_ticked",
    );
    expect(eventTypes(result.events)).toContain("dot_applied");
    expect(ticks.length).toBeGreaterThanOrEqual(2);
    expect(ticks[1]?.tick).toBe((ticks[0]?.tick ?? 0) + 2);
  });

  it("increases damage after overtime starts and still terminates", () => {
    const before = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 3, r: 3 })],
        defender: [unit("def-1", { q: 3, r: 4 })],
      }),
      {
        tickCap: 3,
        overtimeStartTick: 0,
        unitStats: {
          "atk-1": {
            attackDamage: 40,
            armor: 0,
            maxMana: 0,
            attackIntervalTicks: 20,
          },
          "def-1": { ...idle, maxHealth: 800 },
        },
      },
    );
    const after = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 3, r: 3 })],
        defender: [unit("def-1", { q: 3, r: 4 })],
      }),
      {
        tickCap: 3,
        overtimeStartTick: 1,
        unitStats: {
          "atk-1": {
            attackDamage: 40,
            armor: 0,
            maxMana: 0,
            attackIntervalTicks: 20,
          },
          "def-1": { ...idle, maxHealth: 800 },
        },
      },
    );
    const beforeHit = eventsOfType<{
      type: "damage_applied";
      targetId: string;
      rawDamage: number;
    }>(before.events, "damage_applied").find((event) => event.targetId === "def-1");
    const afterHit = eventsOfType<{
      type: "damage_applied";
      targetId: string;
      rawDamage: number;
    }>(after.events, "damage_applied").find((event) => event.targetId === "def-1");
    expect(eventTypes(after.events)).toContain("overtime_tick");
    expect(beforeHit?.rawDamage).toBe(40);
    expect(afterHit?.rawDamage).toBe(44);

    const finished = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 3, r: 2 })],
        defender: [unit("def-1", { q: 3, r: 5 })],
      }),
      { overtimeStartTick: 20 },
    );
    expect(finished.durationTicks).toBeGreaterThan(0);
    expect(finished.durationTicks).toBeLessThanOrEqual(2_000);
    expect(eventTypes(finished.events)).toContain("combat_ended");
  });
});
