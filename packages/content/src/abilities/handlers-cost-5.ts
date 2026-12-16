import {
  adjacentUnits,
  hexDistance,
  highestAttackDamageEnemy,
  livingAllies,
  livingEnemies,
  lowestHealthAlly,
  nearestEnemy,
  requireCaster,
  resolution,
  scaled,
} from "../roster/ability-runtime.js";
import type {
  AbilityCastInput,
  AbilityEffect,
  AbilityHandler,
  AbilityUnitView,
} from "../roster/types.js";

function byDistance(caster: AbilityUnitView, enemies: readonly AbilityUnitView[]): AbilityUnitView[] {
  return [...enemies].sort((left, right) => {
    const distanceDelta = hexDistance(caster, left) - hexDistance(caster, right);
    return distanceDelta !== 0 ? distanceDelta : left.instanceId.localeCompare(right.instanceId);
  });
}

function densestEnemy(input: AbilityCastInput, caster: AbilityUnitView): AbilityUnitView | undefined {
  const enemies = livingEnemies(input, caster);
  return [...enemies].sort((left, right) => {
    const clusterDelta =
      adjacentUnits(right, enemies).length - adjacentUnits(left, enemies).length;
    if (clusterDelta !== 0) {
      return clusterDelta;
    }
    return left.instanceId.localeCompare(right.instanceId);
  })[0];
}

export const cost5Handlers: Readonly<Record<string, AbilityHandler>> = {
  "cinderwell.kilnsovereign.hearthquake": (input) => {
    const caster = requireCaster(input);
    return resolution(
      "cinderwell.kilnsovereign.hearthquake",
      livingEnemies(input, caster).map((enemy) => ({
        kind: "damage" as const,
        targetId: enemy.instanceId,
        amount: scaled(160, input.starLevel),
        damageType: "physical" as const,
      })),
    );
  },

  "cinderwell.tideoracle.undertowrite": (input) => {
    const caster = requireCaster(input);
    const far = [...livingEnemies(input, caster)].sort((left, right) => {
      const distanceDelta = hexDistance(caster, right) - hexDistance(caster, left);
      return distanceDelta !== 0 ? distanceDelta : left.instanceId.localeCompare(right.instanceId);
    });
    return resolution("cinderwell.tideoracle.undertowrite", [
      ...far.slice(0, 2).map((enemy) => ({
        kind: "pull" as const,
        targetId: enemy.instanceId,
        hexes: 1,
      })),
      ...livingEnemies(input, caster)
        .filter((enemy) => hexDistance(caster, enemy) > 2)
        .map((enemy) => ({
          kind: "damage" as const,
          targetId: enemy.instanceId,
          amount: scaled(150, input.starLevel),
          damageType: "magic" as const,
        })),
    ]);
  },

  "cinderwell.rootmother.choirbloom": (input) => {
    const caster = requireCaster(input);
    const weakest = lowestHealthAlly(input, caster, true) ?? caster;
    return resolution("cinderwell.rootmother.choirbloom", [
      ...[caster, ...livingAllies(input, caster)].map((ally) => ({
        kind: "heal" as const,
        targetId: ally.instanceId,
        amount: scaled(180, input.starLevel),
      })),
      {
        kind: "shield",
        targetId: weakest.instanceId,
        amount: scaled(220, input.starLevel),
        durationTicks: 40,
      },
    ]);
  },

  "cinderwell.skyarchitect.loomlattice": (input) => {
    const caster = requireCaster(input);
    const anchor = nearestEnemy(input, caster);
    if (anchor === undefined) {
      return resolution("cinderwell.skyarchitect.loomlattice", []);
    }
    return resolution(
      "cinderwell.skyarchitect.loomlattice",
      livingEnemies(input, caster)
        .filter((enemy) => enemy.hexR === anchor.hexR)
        .map((enemy) => ({
          kind: "damage" as const,
          targetId: enemy.instanceId,
          amount: scaled(170, input.starLevel),
          damageType: "magic" as const,
        })),
    );
  },

  "cinderwell.hollowduke.courtlock": (input) => {
    const caster = requireCaster(input);
    return resolution("cinderwell.hollowduke.courtlock", [
      {
        kind: "shield",
        targetId: caster.instanceId,
        amount: scaled(400, input.starLevel),
        durationTicks: 50,
      },
      ...livingEnemies(input, caster)
        .filter((enemy) => hexDistance(caster, enemy) <= 2)
        .map((enemy) => ({
          kind: "taunt" as const,
          targetId: enemy.instanceId,
          durationTicks: 28,
        })),
    ]);
  },

  "cinderwell.sunmarshal.zenithvolley": (input) => {
    const caster = requireCaster(input);
    const far = [...livingEnemies(input, caster)].sort((left, right) => {
      const distanceDelta = hexDistance(caster, right) - hexDistance(caster, left);
      return distanceDelta !== 0 ? distanceDelta : left.instanceId.localeCompare(right.instanceId);
    });
    const amounts = [260, 180, 120];
    return resolution(
      "cinderwell.sunmarshal.zenithvolley",
      far.slice(0, 3).map((enemy, index) => ({
        kind: "damage" as const,
        targetId: enemy.instanceId,
        amount: scaled(amounts[index] ?? 120, input.starLevel),
        damageType: "physical" as const,
      })),
    );
  },

  "cinderwell.frostqueen.winteredict": (input) => {
    const caster = requireCaster(input);
    return resolution("cinderwell.frostqueen.winteredict", [
      ...livingEnemies(input, caster).map((enemy) => ({
        kind: "damage" as const,
        targetId: enemy.instanceId,
        amount: scaled(120, input.starLevel),
        damageType: "magic" as const,
      })),
      ...livingEnemies(input, caster)
        .filter((enemy) => hexDistance(caster, enemy) <= 2)
        .map((enemy) => ({
          kind: "root" as const,
          targetId: enemy.instanceId,
          durationTicks: 20,
        })),
    ]);
  },

  "cinderwell.nightmatron.orchardwake": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    const offsets = [
      [1, 0],
      [-1, 0],
      [0, 1],
    ] as const;
    const effects: AbilityEffect[] = offsets.map(([dq, dr]) => ({
      kind: "summon" as const,
      summonId: "cinderwell-orchard-guardian",
      hexQ: caster.hexQ + dq,
      hexR: caster.hexR + dr,
      count: 1,
    }));
    if (target !== undefined) {
      for (let index = 0; index < 3; index += 1) {
        effects.push({
          kind: "damage",
          targetId: target.instanceId,
          amount: scaled(90, input.starLevel),
          damageType: "physical",
        });
      }
    }
    return resolution("cinderwell.nightmatron.orchardwake", effects);
  },

  "cinderwell.wellheart.deepwell": (input) => {
    const caster = requireCaster(input);
    return resolution(
      "cinderwell.wellheart.deepwell",
      [caster, ...livingAllies(input, caster)].map((ally) => ({
        kind: "shield" as const,
        targetId: ally.instanceId,
        amount: scaled(ally.currentHealth * 2 < ally.maxHealth ? 240 : 140, input.starLevel),
        durationTicks: 45,
      })),
    );
  },

  "cinderwell.prismwright.spectrumcut": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.prismwright.spectrumcut", []);
    }
    return resolution("cinderwell.prismwright.spectrumcut", [
      {
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(110, input.starLevel),
        damageType: "physical",
      },
      {
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(110, input.starLevel),
        damageType: "magic",
      },
      {
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(70, input.starLevel),
        damageType: "true",
      },
    ]);
  },

  "cinderwell.kindleseer.sparkhost": (input) => {
    const caster = requireCaster(input);
    return resolution(
      "cinderwell.kindleseer.sparkhost",
      byDistance(caster, livingEnemies(input, caster))
        .slice(0, 4)
        .map((enemy) => ({
          kind: "damage" as const,
          targetId: enemy.instanceId,
          amount: scaled(130, input.starLevel),
          damageType: "magic" as const,
        })),
    );
  },

  "cinderwell.anvilcrown.crownfall": (input) => {
    const caster = requireCaster(input);
    const target = densestEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.anvilcrown.crownfall", []);
    }
    const cluster = [target, ...adjacentUnits(target, livingEnemies(input, caster))];
    return resolution(
      "cinderwell.anvilcrown.crownfall",
      cluster.map((enemy) => ({
        kind: "damage" as const,
        targetId: enemy.instanceId,
        amount: scaled(enemy.instanceId === target.instanceId ? 250 : 120, input.starLevel),
        damageType: "physical" as const,
      })),
    );
  },

  "cinderwell.farhearth.horizonbrand": (input) => {
    const caster = requireCaster(input);
    return resolution(
      "cinderwell.farhearth.horizonbrand",
      livingEnemies(input, caster)
        .filter((enemy) => hexDistance(caster, enemy) > 3)
        .flatMap((enemy) => [
          {
            kind: "mark" as const,
            targetId: enemy.instanceId,
            markId: "cinderwell-horizonbrand",
            durationTicks: 40,
          },
          {
            kind: "damage" as const,
            targetId: enemy.instanceId,
            amount: scaled(190, input.starLevel),
            damageType: "magic" as const,
          },
        ]),
    );
  },

  "cinderwell.veinlord.courtcut": (input) => {
    const caster = requireCaster(input);
    const targets = [...livingEnemies(input, caster)].sort((left, right) => {
      const healthDelta = left.currentHealth - right.currentHealth;
      return healthDelta !== 0 ? healthDelta : left.instanceId.localeCompare(right.instanceId);
    });
    return resolution(
      "cinderwell.veinlord.courtcut",
      targets.slice(0, 3).flatMap((enemy) => [
        {
          kind: "dash" as const,
          casterId: caster.instanceId,
          destQ: enemy.hexQ,
          destR: enemy.hexR,
        },
        {
          kind: "damage" as const,
          targetId: enemy.instanceId,
          amount: scaled(150, input.starLevel),
          damageType: "physical" as const,
        },
      ]),
    );
  },

  "cinderwell.bastionwell.grovebastion": (input) => {
    const caster = requireCaster(input);
    return resolution("cinderwell.bastionwell.grovebastion", [
      { kind: "root", targetId: caster.instanceId, durationTicks: 30 },
      {
        kind: "shield",
        targetId: caster.instanceId,
        amount: scaled(420, input.starLevel),
        durationTicks: 50,
      },
      ...livingAllies(input, caster).map((ally) => ({
        kind: "shield" as const,
        targetId: ally.instanceId,
        amount: scaled(160, input.starLevel),
        durationTicks: 50,
      })),
    ]);
  },

  "cinderwell.hexcrown.verdictnova": (input) => {
    const caster = requireCaster(input);
    const target = densestEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.hexcrown.verdictnova", []);
    }
    return resolution(
      "cinderwell.hexcrown.verdictnova",
      [target, ...adjacentUnits(target, livingEnemies(input, caster))].map((enemy) => ({
        kind: "damage" as const,
        targetId: enemy.instanceId,
        amount: scaled(200, input.starLevel),
        damageType: "magic" as const,
      })),
    );
  },

  "cinderwell.duelhearth.hearthduel": (input) => {
    const caster = requireCaster(input);
    const target = highestAttackDamageEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.duelhearth.hearthduel", []);
    }
    return resolution("cinderwell.duelhearth.hearthduel", [
      {
        kind: "dash",
        casterId: caster.instanceId,
        destQ: target.hexQ,
        destR: target.hexR + 1,
      },
      {
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(100, input.starLevel),
        damageType: "physical",
      },
      {
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(140, input.starLevel),
        damageType: "physical",
      },
      {
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(180, input.starLevel),
        damageType: "physical",
      },
    ]);
  },

  "cinderwell.hearthsaint.nightvigil": (input) => {
    const caster = requireCaster(input);
    return resolution(
      "cinderwell.hearthsaint.nightvigil",
      [caster, ...livingAllies(input, caster)].flatMap((ally) => [
        {
          kind: "heal" as const,
          targetId: ally.instanceId,
          amount: scaled(150, input.starLevel),
        },
        {
          kind: "shield" as const,
          targetId: ally.instanceId,
          amount: scaled(120, input.starLevel),
          durationTicks: 35,
        },
      ]),
    );
  },

  "cinderwell.cinderthrone.throneclaim": (input) => {
    const caster = requireCaster(input);
    return resolution(
      "cinderwell.cinderthrone.throneclaim",
      adjacentUnits(caster, livingEnemies(input, caster)).flatMap((enemy) => [
        { kind: "knockback" as const, targetId: enemy.instanceId, hexes: 1 },
        {
          kind: "damage" as const,
          targetId: enemy.instanceId,
          amount: scaled(160, input.starLevel),
          damageType: "physical" as const,
        },
      ]),
    );
  },
};
