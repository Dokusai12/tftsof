import {
  adjacentUnits,
  farthestEnemy,
  hexDistance,
  livingAllies,
  livingEnemies,
  requireCaster,
  resolution,
  scaled,
} from "../roster/ability-runtime.js";
import type { AbilityHandler } from "../roster/types.js";

export const cost7Handlers: Readonly<Record<string, AbilityHandler>> = {
  "cinderwell.vesperkiln.firsthearthwalk": (input) => {
    const caster = requireCaster(input);
    const destination = farthestEnemy(input, caster);
    if (destination === undefined) {
      return resolution("cinderwell.vesperkiln.firsthearthwalk", []);
    }
    const pathHits = livingEnemies(input, caster).filter(
      (enemy) => hexDistance(caster, enemy) <= hexDistance(caster, destination),
    );
    return resolution("cinderwell.vesperkiln.firsthearthwalk", [
      {
        kind: "dash",
        casterId: caster.instanceId,
        destQ: destination.hexQ,
        destR: destination.hexR,
      },
      ...pathHits.map((enemy) => ({
        kind: "damage" as const,
        targetId: enemy.instanceId,
        amount: scaled(140, input.starLevel),
        damageType: "physical" as const,
      })),
      ...adjacentUnits(destination, livingEnemies(input, caster)).map((enemy) => ({
        kind: "damage" as const,
        targetId: enemy.instanceId,
        amount: scaled(220, input.starLevel),
        damageType: "physical" as const,
      })),
      {
        kind: "damage",
        targetId: destination.instanceId,
        amount: scaled(280, input.starLevel),
        damageType: "physical",
      },
    ]);
  },

  "cinderwell.aurelglass.crownvolley": (input) => {
    const caster = requireCaster(input);
    return resolution(
      "cinderwell.aurelglass.crownvolley",
      livingEnemies(input, caster).map((enemy) => {
        const isolated = adjacentUnits(enemy, livingEnemies(input, caster)).length === 0;
        return {
          kind: "damage" as const,
          targetId: enemy.instanceId,
          amount: scaled(isolated ? 240 : 160, input.starLevel),
          damageType: "physical" as const,
        };
      }),
    );
  },

  "cinderwell.umbrabailiff.regentedict": (input) => {
    const caster = requireCaster(input);
    return resolution("cinderwell.umbrabailiff.regentedict", [
      {
        kind: "shield",
        targetId: caster.instanceId,
        amount: scaled(500, input.starLevel),
        durationTicks: 55,
      },
      ...livingEnemies(input, caster).map((enemy) => ({
        kind: "taunt" as const,
        targetId: enemy.instanceId,
        durationTicks: 30,
      })),
      ...livingEnemies(input, caster)
        .filter((enemy) => hexDistance(caster, enemy) <= 2)
        .map((enemy) => ({
          kind: "root" as const,
          targetId: enemy.instanceId,
          durationTicks: 24,
        })),
    ]);
  },

  "cinderwell.solwell.sunwellomen": (input) => {
    const caster = requireCaster(input);
    return resolution("cinderwell.solwell.sunwellomen", [
      ...[caster, ...livingAllies(input, caster)].map((ally) => ({
        kind: "heal" as const,
        targetId: ally.instanceId,
        amount: scaled(220, input.starLevel),
      })),
      ...livingEnemies(input, caster).map((enemy) => ({
        kind: "damage" as const,
        targetId: enemy.instanceId,
        amount: scaled(180, input.starLevel),
        damageType: "magic" as const,
      })),
    ]);
  },
};
