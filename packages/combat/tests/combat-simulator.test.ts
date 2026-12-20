import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import {
  combatInputSchema,
  combatResultSchema,
  CombatSetupError,
  hexDistance,
  mitigatePhysicalDamage,
  PLAYER_DAMAGE_PLACEHOLDER,
  simulateCombat,
} from "../src/index.js";
import { combatInput, eventTypes, unit } from "./helpers.js";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

describe("combat simulator", () => {
  it("rejects an invalid CombatInput", () => {
    const parsed = combatInputSchema.safeParse({ seed: "" });
    expect(parsed.success).toBe(false);
  });

  it("rejects a unit snapshot that omits combat stats", () => {
    const input = combatInput({
      attacker: [unit("atk-1", { q: 3, r: 2 })],
      defender: [unit("def-1", { q: 3, r: 5 })],
    });
    const withoutStats = {
      ...input,
      attacker: {
        ...input.attacker,
        units: input.attacker.units.map(({ stats: _stats, ...rest }) => rest),
      },
    };
    expect(combatInputSchema.safeParse(withoutStats).success).toBe(false);
  });

  it("uses snapshot stats rather than a shared placeholder profile", () => {
    const weak = simulateCombat(
      combatInput({
        attacker: [
          unit("atk-1", { q: 3, r: 2 }, 1, {
            maxHealth: 40,
            attackDamage: 1,
            armor: 0,
            attackRange: 1,
            attackIntervalTicks: 20,
            moveIntervalTicks: 8,
          }),
        ],
        defender: [
          unit("def-1", { q: 3, r: 5 }, 1, {
            maxHealth: 400,
            attackDamage: 80,
            armor: 0,
            attackRange: 1,
            attackIntervalTicks: 20,
            moveIntervalTicks: 8,
          }),
        ],
      }),
    );
    const strong = simulateCombat(
      combatInput({
        attacker: [
          unit("atk-1", { q: 3, r: 2 }, 1, {
            maxHealth: 400,
            attackDamage: 80,
            armor: 0,
            attackRange: 1,
            attackIntervalTicks: 20,
            moveIntervalTicks: 8,
          }),
        ],
        defender: [
          unit("def-1", { q: 3, r: 5 }, 1, {
            maxHealth: 40,
            attackDamage: 1,
            armor: 0,
            attackRange: 1,
            attackIntervalTicks: 20,
            moveIntervalTicks: 8,
          }),
        ],
      }),
    );
    expect(weak.winner).toBe("defender");
    expect(strong.winner).toBe("attacker");
  });

  it("reproduces the same finalStateHash for identical seed and inputs", () => {
    const input = combatInput({
      attacker: [unit("atk-1", { q: 3, r: 2 })],
      defender: [unit("def-1", { q: 3, r: 5 })],
    });
    const first = simulateCombat(input);
    const second = simulateCombat(input);
    expect(first.finalStateHash).toBe(second.finalStateHash);
    expect(first.winner).toBe(second.winner);
    expect(first.durationTicks).toBe(second.durationTicks);
    expect(combatResultSchema.parse(first).finalStateHash).toBe(first.finalStateHash);
  });

  it("acquires the closest living enemy", () => {
    const result = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 2, r: 3 })],
        defender: [
          unit("def-far", { q: 6, r: 7 }),
          unit("def-near", { q: 2, r: 4 }),
        ],
      }),
      {
        unitStats: {
          "atk-1": { attackDamage: 80, maxHealth: 400, attackRange: 1 },
          "def-near": { attackDamage: 1, maxHealth: 40, armor: 0 },
          "def-far": { attackDamage: 1, maxHealth: 400, armor: 0 },
        },
      },
    );

    const firstTarget = result.events.find(
      (event) =>
        event !== null &&
        typeof event === "object" &&
        "type" in event &&
        (event as { type: string }).type === "target_acquired" &&
        (event as { unitId: string }).unitId === "atk-1",
    ) as { targetId: string } | undefined;

    expect(firstTarget?.targetId).toBe("def-near");
    expect(
      hexDistance({ q: 2, r: 3 }, { q: 2, r: 4 }),
    ).toBeLessThan(hexDistance({ q: 2, r: 3 }, { q: 6, r: 7 }));
  });

  it("kills a unit that reaches zero health and omits it from survivors", () => {
    const result = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 1, r: 3 })],
        defender: [unit("def-1", { q: 1, r: 4 })],
      }),
      {
        unitStats: {
          "atk-1": { attackDamage: 200, maxHealth: 300, armor: 0, attackRange: 1 },
          "def-1": { attackDamage: 1, maxHealth: 20, armor: 0, attackRange: 1 },
        },
      },
    );

    expect(eventTypes(result.events)).toContain("unit_died");
    expect(result.winner).toBe("attacker");
    expect(result.survivingUnits.map((entry) => entry.instanceId)).toEqual(["atk-1"]);
    expect(result.survivingUnits.some((entry) => entry.instanceId === "def-1")).toBe(
      false,
    );
  });

  it("rejects two units occupying the same combat hex", () => {
    expect(() =>
      simulateCombat(
        combatInput({
          attacker: [
            unit("atk-1", { q: 2, r: 2 }),
            unit("atk-2", { q: 2, r: 2 }),
          ],
          defender: [unit("def-1", { q: 2, r: 5 })],
        }),
      ),
    ).toThrow(CombatSetupError);
  });

  it("does not step onto a tile occupied by an ally", () => {
    const result = simulateCombat(
      combatInput({
        attacker: [
          unit("atk-mover", { q: 3, r: 1 }),
          unit("atk-block", { q: 3, r: 2 }),
        ],
        defender: [unit("def-1", { q: 3, r: 4 })],
      }),
      {
        tickCap: 40,
        unitStats: {
          "atk-mover": {
            attackDamage: 0,
            maxHealth: 500,
            attackRange: 1,
            moveIntervalTicks: 1,
            maxMana: 0,
          },
          "atk-block": {
            attackDamage: 0,
            maxHealth: 500,
            attackRange: 4,
            moveIntervalTicks: 100,
            maxMana: 0,
          },
          "def-1": {
            attackDamage: 0,
            maxHealth: 500,
            attackRange: 4,
            moveIntervalTicks: 100,
            maxMana: 0,
          },
        },
      },
    );

    const moverSteps = result.events.filter(
      (event) =>
        event !== null &&
        typeof event === "object" &&
        "type" in event &&
        (event as { type: string }).type === "unit_moved" &&
        (event as { unitId: string }).unitId === "atk-mover",
    ) as Array<{ to: { q: number; r: number } }>;

    expect(moverSteps.length).toBeGreaterThan(0);
    expect(moverSteps.some((step) => step.to.q === 3 && step.to.r === 2)).toBe(false);

    const mover = result.survivingUnits.find(
      (entry) => entry.instanceId === "atk-mover",
    );
    const blocker = result.survivingUnits.find(
      (entry) => entry.instanceId === "atk-block",
    );
    expect(mover).toBeDefined();
    expect(blocker).toBeDefined();
    expect(mover?.hex).not.toEqual(blocker?.hex);
  });

  it("terminates at the tick cap when neither side can finish the fight", () => {
    const tickCap = 25;
    const result = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 0, r: 3 })],
        defender: [unit("def-1", { q: 0, r: 4 })],
      }),
      {
        tickCap,
        unitStats: {
          "atk-1": { attackDamage: 0, maxHealth: 500, attackRange: 1, maxMana: 0 },
          "def-1": { attackDamage: 0, maxHealth: 500, attackRange: 1, maxMana: 0 },
        },
      },
    );

    expect(result.durationTicks).toBe(tickCap);
    expect(result.winner).toBe("draw");
    expect(result.survivingUnits).toHaveLength(2);
    const ended = result.events.find(
      (event) =>
        event !== null &&
        typeof event === "object" &&
        "type" in event &&
        (event as { type: string }).type === "combat_ended",
    ) as { reason: string } | undefined;
    expect(ended?.reason).toBe("tick_cap");
  });

  it("applies armor mitigation to physical basic attacks", () => {
    const lowArmor = mitigatePhysicalDamage({ rawDamage: 50, armor: 0 });
    const highArmor = mitigatePhysicalDamage({ rawDamage: 50, armor: 100 });
    expect(highArmor.mitigatedDamage).toBeLessThan(lowArmor.mitigatedDamage);
    expect(highArmor.formulaStatus).toBe("assumption");
  });

  it("labels the player-damage placeholder as unverified", () => {
    const result = simulateCombat(
      combatInput({
        attacker: [unit("atk-1", { q: 4, r: 3 })],
        defender: [unit("def-1", { q: 4, r: 4 })],
      }),
      {
        unitStats: {
          "atk-1": { attackDamage: 200, maxHealth: 300, armor: 0 },
          "def-1": { attackDamage: 1, maxHealth: 10, armor: 0 },
        },
      },
    );
    const placeholder = result.events.find(
      (event) =>
        event !== null &&
        typeof event === "object" &&
        "type" in event &&
        (event as { type: string }).type === "player_damage_placeholder",
    ) as { verification: string; playerDamage: number } | undefined;

    expect(PLAYER_DAMAGE_PLACEHOLDER.status).toBe("unverified");
    expect(placeholder?.verification).toBe("unverified");
    expect(placeholder?.playerDamage).toBe(result.playerDamage);
  });

  it("does not call Math.random in combat sources", () => {
    const files = [
      "src/simulation/simulate.ts",
      "src/simulation/rng.ts",
      "src/simulation/setup.ts",
      "src/targeting/acquire-target.ts",
      "src/targeting/find-targets.ts",
      "src/movement/pathfind.ts",
      "src/damage/physical.ts",
      "src/damage/magic.ts",
      "src/damage/true-damage.ts",
      "src/damage/deal-damage.ts",
      "src/abilities/cast.ts",
      "src/abilities/mana.ts",
      "src/abilities/summon.ts",
      "src/effects/heal.ts",
      "src/effects/shield.ts",
      "src/effects/status.ts",
      "src/projectiles/create-projectile.ts",
      "src/projectiles/advance.ts",
      "src/damage/crit.ts",
      "src/effects/dot.ts",
      "src/movement/forced.ts",
      "src/simulation/overtime.ts",
      "src/damage/chain.ts",
      "src/damage/execute.ts",
      "src/effects/death.ts",
      "src/effects/resurrect.ts",
    ];
    for (const relative of files) {
      const source = readFileSync(resolve(packageRoot, relative), "utf8");
      expect(source.includes("Math.random(")).toBe(false);
    }
  });
});
