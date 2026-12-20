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
  magicResist: 0,
  attackIntervalTicks: 20,
} as const;

describe("chains, triggers, resurrection, and executions", () => {
  it("bounces chain damage to the next closest enemy", () => {
    const result = simulateCombat(
      combatInput({
        seed: "chain-seed",
        attacker: [unit("atk-1", { q: 1, r: 3 })],
        defender: [
          unit("def-near", { q: 2, r: 4 }),
          unit("def-far", { q: 4, r: 4 }),
        ],
      }),
      {
        tickCap: 3,
        overtimeStartTick: 0,
        abilityHandlers: {
          "test.chain": {
            handlerId: "test.chain",
            range: 8,
            effects: [
              {
                kind: "chain",
                damageType: "true",
                amount: 20,
                amountFrom: "flat",
                bounces: 1,
                range: 3,
              },
            ],
          },
        },
        unitStats: {
          "atk-1": {
            maxMana: 10,
            startingMana: 10,
            abilityHandlerId: "test.chain",
            attackDamage: 0,
            attackRange: 1,
          },
          "def-near": { ...idle, maxHealth: 200 },
          "def-far": { ...idle, maxHealth: 200 },
        },
      },
    );

    const hops = eventsOfType<{ type: "chain_hop"; targetId: string; hop: number }>(
      result.events,
      "chain_hop",
    );
    expect(hops.map((hop) => hop.targetId)).toEqual(["def-near", "def-far"]);
    const chainTick = hops[0]?.hop === 0 ? eventsOfType<{ type: "chain_hop"; tick: number }>(
      result.events,
      "chain_hop",
    )[0]?.tick : undefined;
    expect(
      eventsOfType<{ type: "damage_applied"; targetId: string; tick: number }>(
        result.events,
        "damage_applied",
      )
        .filter((event) => event.tick === chainTick)
        .map((event) => event.targetId),
    ).toEqual(["def-near", "def-far"]);
  });

  it("fires death and kill triggers from combat-only handlers", () => {
    const result = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 2, r: 3 })],
        defender: [unit("def-1", { q: 2, r: 4 })],
      }),
      {
        tickCap: 4,
        overtimeStartTick: 0,
        abilityHandlers: {
          "test.death": {
            handlerId: "test.death",
            effects: [
              {
                kind: "deal_damage",
                damageType: "true",
                amount: 1,
                amountFrom: "flat",
                target: { kind: "closest", filter: "enemies" },
              },
            ],
          },
          "test.kill": {
            handlerId: "test.kill",
            effects: [
              {
                kind: "heal",
                amount: 15,
                amountFrom: "flat",
                target: { kind: "self" },
              },
            ],
          },
        },
        unitStats: {
          "atk-1": {
            attackDamage: 80,
            armor: 0,
            maxHealth: 200,
            maxMana: 0,
            onKillHandlerId: "test.kill",
          },
          "def-1": {
            ...idle,
            maxHealth: 20,
            onDeathHandlerId: "test.death",
          },
        },
      },
    );

    const triggers = eventsOfType<{
      type: "trigger_fired";
      trigger: string;
      unitId: string;
    }>(result.events, "trigger_fired");
    expect(triggers.some((event) => event.trigger === "death" && event.unitId === "def-1")).toBe(
      true,
    );
    expect(triggers.some((event) => event.trigger === "kill" && event.unitId === "atk-1")).toBe(
      true,
    );
    expect(eventTypes(result.events)).toContain("heal_applied");
    expect(result.winner).toBe("attacker");
  });

  it("resurrects a unit with a remaining charge and keeps combat going", () => {
    const result = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 2, r: 3 })],
        defender: [unit("def-1", { q: 2, r: 4 })],
      }),
      {
        tickCap: 8,
        overtimeStartTick: 0,
        unitStats: {
          "atk-1": {
            attackDamage: 80,
            armor: 0,
            maxMana: 0,
            attackIntervalTicks: 3,
          },
          "def-1": {
            ...idle,
            maxHealth: 20,
            resurrectCharges: 1,
            resurrectDelayTicks: 1,
            resurrectHealthPercent: 50,
          },
        },
      },
    );

    expect(eventTypes(result.events)).toContain("resurrection_queued");
    expect(eventTypes(result.events)).toContain("unit_resurrected");
    const deaths = eventsOfType<{ type: "unit_died"; unitId: string }>(
      result.events,
      "unit_died",
    ).filter((event) => event.unitId === "def-1");
    expect(deaths.length).toBeGreaterThanOrEqual(1);
    expect(result.durationTicks).toBeGreaterThan(1);
  });

  it("executes a target at or below the health threshold", () => {
    const executed = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 2, r: 3 })],
        defender: [unit("def-1", { q: 2, r: 4 })],
      }),
      {
        tickCap: 3,
        overtimeStartTick: 0,
        abilityHandlers: {
          "test.execute": {
            handlerId: "test.execute",
            effects: [
              {
                kind: "execute",
                healthPercent: 100,
                target: { kind: "current_target" },
              },
            ],
          },
        },
        unitStats: {
          "atk-1": {
            maxMana: 10,
            startingMana: 10,
            abilityHandlerId: "test.execute",
            attackDamage: 0,
          },
          "def-1": { ...idle, maxHealth: 300 },
        },
      },
    );
    expect(eventTypes(executed.events)).toContain("unit_executed");
    expect(executed.winner).toBe("attacker");

    const survived = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 2, r: 3 })],
        defender: [unit("def-1", { q: 2, r: 4 })],
      }),
      {
        tickCap: 3,
        overtimeStartTick: 0,
        abilityHandlers: {
          "test.execute": {
            handlerId: "test.execute",
            effects: [
              {
                kind: "execute",
                healthPercent: 10,
                target: { kind: "current_target" },
              },
            ],
          },
        },
        unitStats: {
          "atk-1": {
            maxMana: 10,
            startingMana: 10,
            abilityHandlerId: "test.execute",
            attackDamage: 0,
          },
          "def-1": { ...idle, maxHealth: 300 },
        },
      },
    );
    expect(eventTypes(survived.events)).toContain("execute_failed");
    expect(survived.survivingUnits.some((entry) => entry.instanceId === "def-1")).toBe(true);
  });

  it("reproduces the same hash with chain, triggers, and resurrection enabled", () => {
    const input = combatInput({
      seed: "trigger-determinism",
      attacker: [unit("atk-1", { q: 1, r: 3 })],
      defender: [
        unit("def-1", { q: 2, r: 4 }),
        unit("def-2", { q: 4, r: 4 }),
      ],
    });
    const config = {
      tickCap: 20,
      overtimeStartTick: 0,
      abilityHandlers: {
        "test.chain": {
          handlerId: "test.chain" as const,
          range: 8,
          effects: [
            {
              kind: "chain" as const,
              damageType: "true" as const,
              amount: 15,
              amountFrom: "flat" as const,
              bounces: 1,
              range: 3,
            },
          ],
        },
      },
      unitStats: {
        "atk-1": {
          maxMana: 10,
          startingMana: 10,
          abilityHandlerId: "test.chain",
          attackDamage: 10,
          attackIntervalTicks: 4,
        },
        "def-1": { ...idle, maxHealth: 80, resurrectCharges: 1 },
        "def-2": { ...idle, maxHealth: 80 },
      },
    };
    const first = simulateCombat(input, config);
    const second = simulateCombat(input, config);
    expect(first.finalStateHash).toBe(second.finalStateHash);
    expect(first.events).toEqual(second.events);
    expect(first.durationTicks).toBeLessThanOrEqual(20);
    expect(eventTypes(first.events)).toContain("combat_ended");
  });
});
