import {
  adjacentUnits,
  emptyIfMissing,
  farthestEnemy,
  hexDistance,
  livingAllies,
  livingEnemies,
  lowestHealthAlly,
  lowestHealthEnemy,
  nearestEnemy,
  requireCaster,
  resolution,
  scaled,
} from "../roster/ability-runtime.js";
import type { AbilityEffect, AbilityHandler } from "../roster/types.js";

function nearestEnemies(
  input: Parameters<AbilityHandler>[0],
  caster: ReturnType<typeof requireCaster>,
  count: number,
) {
  return [...livingEnemies(input, caster)]
    .sort((left, right) => {
      const distanceDelta = hexDistance(caster, left) - hexDistance(caster, right);
      return distanceDelta !== 0 ? distanceDelta : left.instanceId.localeCompare(right.instanceId);
    })
    .slice(0, count);
}

export const cost4Handlers: Readonly<Record<string, AbilityHandler>> = {
  "cinderwell.firstspark.kindlechain": (input) => {
    const caster = requireCaster(input);
    const chain = nearestEnemies(input, caster, 3);
    const amounts = [200, 130, 80];
    return resolution(
      "cinderwell.firstspark.kindlechain",
      chain.map((enemy, index) => ({
        kind: "damage" as const,
        targetId: enemy.instanceId,
        amount: scaled(amounts[index] ?? 80, input.starLevel),
        damageType: "magic" as const,
      })),
    );
  },

  "cinderwell.vaultkiln.doorward": (input) => {
    const caster = requireCaster(input);
    return resolution("cinderwell.vaultkiln.doorward", [
      {
        kind: "shield",
        targetId: caster.instanceId,
        amount: scaled(360, input.starLevel),
        durationTicks: 50,
      },
      ...adjacentUnits(caster, livingAllies(input, caster)).map((ally) => ({
        kind: "shield" as const,
        targetId: ally.instanceId,
        amount: scaled(140, input.starLevel),
        durationTicks: 50,
      })),
    ]);
  },

  "cinderwell.emberduelist.riposteheat": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    return emptyIfMissing("cinderwell.emberduelist.riposteheat", target, [
      {
        kind: "damage",
        targetId: target?.instanceId ?? "",
        amount: scaled(160, input.starLevel),
        damageType: "physical",
      },
      {
        kind: "damage",
        targetId: target?.instanceId ?? "",
        amount: scaled(90, input.starLevel),
        damageType: "true",
      },
    ]);
  },

  "cinderwell.harborcrown.tidevolley": (input) => {
    const caster = requireCaster(input);
    return resolution(
      "cinderwell.harborcrown.tidevolley",
      nearestEnemies(input, caster, 3).map((enemy) => ({
        kind: "damage" as const,
        targetId: enemy.instanceId,
        amount: scaled(115, input.starLevel),
        damageType: "physical" as const,
      })),
    );
  },

  "cinderwell.deepglass.pressurebreak": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.deepglass.pressurebreak", []);
    }
    const shred = Math.max(6, Math.round(target.armor * 0.25));
    return resolution("cinderwell.deepglass.pressurebreak", [
      {
        kind: "modify_stat",
        targetId: target.instanceId,
        stat: "armor",
        delta: -shred,
        durationTicks: 40,
      },
      {
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(170, input.starLevel) + Math.max(0, target.armor - shred),
        damageType: "physical",
      },
    ]);
  },

  "cinderwell.choirthorn.canticlebind": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    return emptyIfMissing("cinderwell.choirthorn.canticlebind", target, [
      { kind: "stun", targetId: target?.instanceId ?? "", durationTicks: 25 },
      {
        kind: "damage",
        targetId: target?.instanceId ?? "",
        amount: scaled(175, input.starLevel),
        damageType: "magic",
      },
    ]);
  },

  "cinderwell.groveheart.bloomwell": (input) => {
    const caster = requireCaster(input);
    const target = lowestHealthAlly(input, caster, true);
    if (target === undefined) {
      return resolution("cinderwell.groveheart.bloomwell", []);
    }
    return resolution("cinderwell.groveheart.bloomwell", [
      {
        kind: "heal",
        targetId: target.instanceId,
        amount: scaled(260, input.starLevel),
      },
      ...adjacentUnits(target, [caster, ...livingAllies(input, caster)])
        .filter((ally) => ally.instanceId !== target.instanceId)
        .map((ally) => ({
          kind: "heal" as const,
          targetId: ally.instanceId,
          amount: scaled(90, input.starLevel),
        })),
    ]);
  },

  "cinderwell.highloom.skylance": (input) => {
    const caster = requireCaster(input);
    const far = farthestEnemy(input, caster);
    const near = nearestEnemy(input, caster);
    if (far === undefined) {
      return resolution("cinderwell.highloom.skylance", []);
    }
    const effects = [
      {
        kind: "damage" as const,
        targetId: far.instanceId,
        amount: scaled(240, input.starLevel),
        damageType: "physical" as const,
      },
    ];
    if (near !== undefined && near.instanceId !== far.instanceId) {
      effects.push({
        kind: "damage",
        targetId: near.instanceId,
        amount: scaled(100, input.starLevel),
        damageType: "physical",
      });
    }
    return resolution("cinderwell.highloom.skylance", effects);
  },

  "cinderwell.stormpage.sheetlightning": (input) => {
    const caster = requireCaster(input);
    const chain = nearestEnemies(input, caster, 3);
    return resolution(
      "cinderwell.stormpage.sheetlightning",
      chain.map((enemy, index) => ({
        kind: "damage" as const,
        targetId: enemy.instanceId,
        amount: scaled(index === 0 ? 190 : 95, input.starLevel),
        damageType: "magic" as const,
      })),
    );
  },

  "cinderwell.courtregent.gavelcrush": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    return emptyIfMissing("cinderwell.courtregent.gavelcrush", target, [
      {
        kind: "damage",
        targetId: target?.instanceId ?? "",
        amount: scaled(230, input.starLevel),
        damageType: "physical",
      },
      { kind: "knockback", targetId: target?.instanceId ?? "", hexes: 1 },
    ]);
  },

  "cinderwell.maskrunner.swapmask": (input) => {
    const caster = requireCaster(input);
    const target = lowestHealthEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.maskrunner.swapmask", []);
    }
    return resolution("cinderwell.maskrunner.swapmask", [
      {
        kind: "dash",
        casterId: caster.instanceId,
        destQ: target.hexQ,
        destR: target.hexR,
      },
      {
        kind: "dash",
        casterId: target.instanceId,
        destQ: caster.hexQ,
        destR: caster.hexR,
      },
      {
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(210, input.starLevel),
        damageType: "physical",
      },
    ]);
  },

  "cinderwell.sundialist.hourward": (input) => {
    const caster = requireCaster(input);
    return resolution(
      "cinderwell.sundialist.hourward",
      [caster, ...livingAllies(input, caster)]
        .filter((ally) => hexDistance(caster, ally) <= 2)
        .map((ally) => ({
          kind: "shield" as const,
          targetId: ally.instanceId,
          amount: scaled(150, input.starLevel),
          durationTicks: 40,
        })),
    );
  },

  "cinderwell.glassdune.shardfan": (input) => {
    const caster = requireCaster(input);
    return resolution(
      "cinderwell.glassdune.shardfan",
      livingEnemies(input, caster)
        .filter((enemy) => hexDistance(caster, enemy) <= 3)
        .map((enemy) => ({
          kind: "damage" as const,
          targetId: enemy.instanceId,
          amount: scaled(105, input.starLevel),
          damageType: "physical" as const,
        })),
    );
  },

  "cinderwell.frostmarshal.rimewall": (input) => {
    const caster = requireCaster(input);
    return resolution(
      "cinderwell.frostmarshal.rimewall",
      [caster, ...livingAllies(input, caster)]
        .filter((ally) => ally.hexR === caster.hexR)
        .map((ally) => ({
          kind: "shield" as const,
          targetId: ally.instanceId,
          amount: scaled(180, input.starLevel),
          durationTicks: 45,
        })),
    );
  },

  "cinderwell.rimeoracle.stillomen": (input) => {
    const caster = requireCaster(input);
    return resolution(
      "cinderwell.rimeoracle.stillomen",
      nearestEnemies(input, caster, 2).flatMap((enemy) => [
        { kind: "stun" as const, targetId: enemy.instanceId, durationTicks: 18 },
        {
          kind: "damage" as const,
          targetId: enemy.instanceId,
          amount: scaled(80, input.starLevel),
          damageType: "magic" as const,
        },
      ]),
    );
  },

  "cinderwell.nightregent.orchardfall": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.nightregent.orchardfall", []);
    }
    return resolution("cinderwell.nightregent.orchardfall", [
      {
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(200, input.starLevel),
        damageType: "magic",
      },
      ...adjacentUnits(target, livingEnemies(input, caster))
        .filter((enemy) => enemy.instanceId !== target.instanceId)
        .map((enemy) => ({
          kind: "damage" as const,
          targetId: enemy.instanceId,
          amount: scaled(110, input.starLevel),
          damageType: "magic" as const,
        })),
    ]);
  },

  "cinderwell.bloomknife.petalexecute": (input) => {
    const caster = requireCaster(input);
    const target = lowestHealthEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.bloomknife.petalexecute", []);
    }
    const execute = target.currentHealth * 10 < target.maxHealth * 3;
    return resolution("cinderwell.bloomknife.petalexecute", [
      {
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(execute ? 320 : 180, input.starLevel),
        damageType: execute ? "true" : "physical",
      },
    ]);
  },

  "cinderwell.prismkiln.splitheat": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    return emptyIfMissing("cinderwell.prismkiln.splitheat", target, [
      {
        kind: "damage",
        targetId: target?.instanceId ?? "",
        amount: scaled(125, input.starLevel),
        damageType: "physical",
      },
      {
        kind: "damage",
        targetId: target?.instanceId ?? "",
        amount: scaled(125, input.starLevel),
        damageType: "magic",
      },
    ]);
  },

  "cinderwell.tideprism.refractshield": (input) => {
    const caster = requireCaster(input);
    const pool = [caster, ...livingAllies(input, caster)].sort((left, right) => {
      const healthDelta = left.currentHealth - right.currentHealth;
      return healthDelta !== 0 ? healthDelta : left.instanceId.localeCompare(right.instanceId);
    });
    const target = nearestEnemy(input, caster);
    const effects: AbilityEffect[] = pool.slice(0, 2).map((ally) => ({
      kind: "shield" as const,
      targetId: ally.instanceId,
      amount: scaled(170, input.starLevel),
      durationTicks: 40,
    }));
    if (target !== undefined) {
      effects.push({
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(70, input.starLevel),
        damageType: "magic",
      });
    }
    return resolution("cinderwell.tideprism.refractshield", effects);
  },

  "cinderwell.skywell.updraftward": (input) => {
    const caster = requireCaster(input);
    return resolution(
      "cinderwell.skywell.updraftward",
      adjacentUnits(caster, livingAllies(input, caster)).flatMap((ally) => [
        { kind: "untargetable" as const, targetId: ally.instanceId, durationTicks: 16 },
        {
          kind: "shield" as const,
          targetId: ally.instanceId,
          amount: scaled(80, input.starLevel),
          durationTicks: 24,
        },
      ]),
    );
  },

  "cinderwell.rootkindle.grovehatch": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    const effects: AbilityEffect[] = [
      {
        kind: "summon",
        summonId: "cinderwell-grove-guardian",
        hexQ: caster.hexQ,
        hexR: caster.hexR + 1,
        count: 1,
      },
    ];
    if (target !== undefined) {
      effects.push({
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(160, input.starLevel),
        damageType: "physical",
      });
    }
    return resolution("cinderwell.rootkindle.grovehatch", effects);
  },

  "cinderwell.sunwarden.noonstand": (input) => {
    const caster = requireCaster(input);
    return resolution("cinderwell.sunwarden.noonstand", [
      {
        kind: "shield",
        targetId: caster.instanceId,
        amount: scaled(320, input.starLevel),
        durationTicks: 45,
      },
      ...adjacentUnits(caster, livingEnemies(input, caster)).map((enemy) => ({
        kind: "stun" as const,
        targetId: enemy.instanceId,
        durationTicks: 18,
      })),
    ]);
  },
};
