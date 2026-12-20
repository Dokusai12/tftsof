import { describe, expect, it } from "vitest";

import {
  CombatAbilityError,
  combatSimulationConfigSchema,
  mitigateMagicDamage,
  mitigateTrueDamage,
  simulateCombat,
} from "../src/index.js";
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

describe("combat abilities and effects", () => {
  it("rejects an invalid combat-only simulation config", () => {
    const parsed = combatSimulationConfigSchema.safeParse({
      unitStats: { "atk-1": { maxMana: -1 } },
    });
    expect(parsed.success).toBe(false);
  });

  it("reproduces the same hash when mana, casts, and projectiles are enabled", () => {
    const input = combatInput({
      seed: "ability-determinism",
      attacker: [
        unit("atk-1", { q: 2, r: 2 }, 1, {
          maxHealth: 500,
          attackDamage: 40,
          armor: 10,
          attackRange: 2,
          attackIntervalTicks: 12,
          moveIntervalTicks: 6,
        }),
      ],
      defender: [
        unit("def-1", { q: 2, r: 5 }, 1, {
          maxHealth: 500,
          attackDamage: 35,
          armor: 12,
          attackRange: 2,
          attackIntervalTicks: 14,
          moveIntervalTicks: 6,
        }),
      ],
    });
    const first = simulateCombat(input);
    const second = simulateCombat(input);
    expect(first.finalStateHash).toBe(second.finalStateHash);
    expect(first.events).toEqual(second.events);
    expect(eventTypes(first.events)).toContain("ability_cast");
    expect(eventTypes(first.events)).toContain("projectile_created");
  });

  it("absorbs incoming damage with shields before health", () => {
    const result = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 3, r: 3 })],
        defender: [unit("def-1", { q: 3, r: 4 })],
      }),
      {
        tickCap: 5,
        unitStats: {
          "atk-1": {
            attackDamage: 40,
            armor: 0,
            maxMana: 0,
            attackIntervalTicks: 20,
          },
          "def-1": {
            attackDamage: 0,
            armor: 0,
            maxHealth: 200,
            maxMana: 0,
            startingShield: 80,
            attackIntervalTicks: 20,
          },
        },
      },
    );

    const firstHit = eventsOfType<{
      type: "damage_applied";
      targetId: string;
      mitigatedDamage: number;
      shieldAbsorbed: number;
      healthDamage: number;
      remainingHealth: number;
    }>(result.events, "damage_applied").find((event) => event.targetId === "def-1");

    expect(firstHit).toBeDefined();
    expect(firstHit?.mitigatedDamage).toBe(40);
    expect(firstHit?.shieldAbsorbed).toBe(40);
    expect(firstHit?.healthDamage).toBe(0);
    expect(firstHit?.remainingHealth).toBe(200);
  });

  it("prevents a stunned unit from attacking, moving, or casting", () => {
    const result = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 1, r: 3 })],
        defender: [unit("def-1", { q: 1, r: 4 })],
      }),
      {
        tickCap: 12,
        unitStats: {
          "atk-1": {
            attackDamage: 10,
            armor: 0,
            maxMana: 0,
            attackIntervalTicks: 4,
          },
          "def-1": {
            attackDamage: 50,
            maxHealth: 400,
            armor: 0,
            maxMana: 60,
            startingMana: 60,
            startingStunTicks: 10,
            attackIntervalTicks: 4,
          },
        },
      },
    );

    const prevented = eventsOfType<{ type: "action_prevented"; unitId: string; tick: number }>(
      result.events,
      "action_prevented",
    ).filter((event) => event.unitId === "def-1" && event.tick <= 10);
    expect(prevented.length).toBeGreaterThan(0);

    const defenderAttacks = eventsOfType<{ type: "basic_attack"; attackerId: string; tick: number }>(
      result.events,
      "basic_attack",
    ).filter((event) => event.attackerId === "def-1" && event.tick <= 10);
    const defenderCasts = eventsOfType<{ type: "ability_cast"; unitId: string; tick: number }>(
      result.events,
      "ability_cast",
    ).filter((event) => event.unitId === "def-1" && event.tick <= 10);
    const defenderMoves = eventsOfType<{ type: "unit_moved"; unitId: string; tick: number }>(
      result.events,
      "unit_moved",
    ).filter((event) => event.unitId === "def-1" && event.tick <= 10);

    expect(defenderAttacks).toHaveLength(0);
    expect(defenderCasts).toHaveLength(0);
    expect(defenderMoves).toHaveLength(0);
  });

  it("still terminates when abilities and projectiles are active", () => {
    const result = simulateCombat(
      combatInput({
        attacker: [
          unit("atk-1", { q: 3, r: 2 }, 1, {
            maxHealth: 420,
            attackDamage: 45,
            armor: 15,
            attackRange: 2,
            attackIntervalTicks: 16,
            moveIntervalTicks: 7,
          }),
        ],
        defender: [
          unit("def-1", { q: 3, r: 5 }, 1, {
            maxHealth: 380,
            attackDamage: 42,
            armor: 14,
            attackRange: 1,
            attackIntervalTicks: 16,
            moveIntervalTicks: 7,
          }),
        ],
      }),
    );

    expect(result.durationTicks).toBeGreaterThan(0);
    expect(result.durationTicks).toBeLessThanOrEqual(2_000);
    expect(["attacker", "defender", "draw"]).toContain(result.winner);
    expect(eventTypes(result.events)).toContain("combat_ended");
    expect(eventTypes(result.events)).toContain("ability_cast");
  });

  it("locks mana gain after a cast", () => {
    const result = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 2, r: 3 })],
        defender: [unit("def-1", { q: 2, r: 4 })],
      }),
      {
        tickCap: 40,
        unitStats: {
          "atk-1": {
            attackDamage: 8,
            maxHealth: 800,
            armor: 0,
            maxMana: 20,
            startingMana: 20,
            manaLockTicks: 12,
            attackIntervalTicks: 4,
            abilityPower: 10,
          },
          "def-1": {
            attackDamage: 0,
            maxHealth: 800,
            armor: 0,
            maxMana: 0,
            attackIntervalTicks: 4,
          },
        },
      },
    );

    const cast = eventsOfType<{ type: "ability_cast"; tick: number; unitId: string }>(
      result.events,
      "ability_cast",
    ).find((event) => event.unitId === "atk-1");
    const lock = eventsOfType<{ type: "mana_locked"; tick: number; untilTick: number; unitId: string }>(
      result.events,
      "mana_locked",
    ).find((event) => event.unitId === "atk-1");
    expect(cast).toBeDefined();
    expect(lock?.untilTick).toBe((cast?.tick ?? 0) + 12);

    const manaDuringLock = eventsOfType<{ type: "mana_gained"; unitId: string; tick: number }>(
      result.events,
      "mana_gained",
    ).filter(
      (event) =>
        event.unitId === "atk-1" &&
        event.tick >= (cast?.tick ?? 0) &&
        event.tick < (lock?.untilTick ?? 0),
    );
    expect(manaDuringLock).toHaveLength(0);
  });

  it("applies magic resist to magic damage and ignores resists for true damage", () => {
    const magic = mitigateMagicDamage({ rawDamage: 50, magicResist: 100 });
    const unmitigated = mitigateMagicDamage({ rawDamage: 50, magicResist: 0 });
    const truth = mitigateTrueDamage({ rawDamage: 50 });
    expect(magic.mitigatedDamage).toBeLessThan(unmitigated.mitigatedDamage);
    expect(truth.mitigatedDamage).toBe(50);
  });

  it("runs typed ability handlers for heal, shield, stun, projectile, and summon", () => {
    const result = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 3, r: 3 })],
        defender: [unit("def-1", { q: 3, r: 4 })],
      }),
      {
        tickCap: 8,
        abilityHandlers: {
          "test.support": {
            handlerId: "test.support",
            effects: [
              {
                kind: "heal",
                amount: 25,
                amountFrom: "flat",
                target: { kind: "self" },
              },
              {
                kind: "shield",
                amount: 30,
                amountFrom: "flat",
                target: { kind: "self" },
              },
              {
                kind: "apply_status",
                status: "stun",
                durationTicks: 4,
                target: { kind: "current_target" },
              },
              {
                kind: "create_projectile",
                damageType: "true",
                amount: 15,
                amountFrom: "flat",
                target: { kind: "current_target" },
              },
              { kind: "summon", count: 1 },
            ],
          },
        },
        unitStats: {
          "atk-1": {
            attackDamage: 5,
            maxHealth: 300,
            armor: 0,
            maxMana: 10,
            startingMana: 10,
            abilityHandlerId: "test.support",
            attackIntervalTicks: 20,
          },
          "def-1": {
            attackDamage: 5,
            maxHealth: 300,
            armor: 0,
            magicResist: 0,
            maxMana: 0,
            attackIntervalTicks: 20,
          },
        },
      },
    );

    const types = eventTypes(result.events);
    expect(types).toContain("heal_applied");
    expect(types).toContain("shield_applied");
    expect(types).toContain("status_applied");
    expect(types).toContain("projectile_created");
    expect(types).toContain("unit_summoned");
  });

  it("fails clearly for an unknown ability handler", () => {
    expect(() =>
      simulateCombat(
        combatInput({
          attacker: [unit("atk-1", { q: 2, r: 3 })],
          defender: [unit("def-1", { q: 2, r: 4 })],
        }),
        {
          unitStats: {
            "atk-1": {
              startingMana: 60,
              abilityHandlerId: "missing.handler",
            },
          },
        },
      ),
    ).toThrow(CombatAbilityError);
  });
});
