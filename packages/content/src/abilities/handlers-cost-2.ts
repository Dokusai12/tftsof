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

export const cost2Handlers: Readonly<Record<string, AbilityHandler>> = {
  "cinderwell.kilnrunner.emberblink": (input) => {
    const caster = requireCaster(input);
    const target = lowestHealthEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.kilnrunner.emberblink", []);
    }
    return resolution("cinderwell.kilnrunner.emberblink", [
      {
        kind: "dash",
        casterId: caster.instanceId,
        destQ: target.hexQ,
        destR: target.hexR + 1,
      },
      {
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(150, input.starLevel),
        damageType: "physical",
      },
    ]);
  },

  "cinderwell.cinderlatch.twinlatch": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    return emptyIfMissing("cinderwell.cinderlatch.twinlatch", target, [
      {
        kind: "damage",
        targetId: target?.instanceId ?? "",
        amount: scaled(80, input.starLevel),
        damageType: "physical",
      },
      {
        kind: "damage",
        targetId: target?.instanceId ?? "",
        amount: scaled(95, input.starLevel),
        damageType: "physical",
      },
    ]);
  },

  "cinderwell.tidehook.harborpull": (input) => {
    const caster = requireCaster(input);
    const target = farthestEnemy(input, caster);
    return emptyIfMissing("cinderwell.tidehook.harborpull", target, [
      { kind: "pull", targetId: target?.instanceId ?? "", hexes: 1 },
      {
        kind: "damage",
        targetId: target?.instanceId ?? "",
        amount: scaled(70, input.starLevel),
        damageType: "physical",
      },
    ]);
  },

  "cinderwell.brinecantor.saltline": (input) => {
    const caster = requireCaster(input);
    const primary = nearestEnemy(input, caster);
    if (primary === undefined) {
      return resolution("cinderwell.brinecantor.saltline", []);
    }
    const behind = livingEnemies(input, caster).find(
      (enemy) =>
        enemy.instanceId !== primary.instanceId &&
        enemy.hexQ === primary.hexQ &&
        enemy.hexR === primary.hexR + Math.sign(primary.hexR - caster.hexR || 1),
    );
    const effects = [
      {
        kind: "damage" as const,
        targetId: primary.instanceId,
        amount: scaled(120, input.starLevel),
        damageType: "magic" as const,
      },
    ];
    if (behind !== undefined) {
      effects.push({
        kind: "damage",
        targetId: behind.instanceId,
        amount: scaled(80, input.starLevel),
        damageType: "magic",
      });
    }
    return resolution("cinderwell.brinecantor.saltline", effects);
  },

  "cinderwell.rootcant.twinbark": (input) => {
    const caster = requireCaster(input);
    const pool = [caster, ...livingAllies(input, caster)].sort((left, right) => {
      const healthDelta = left.currentHealth - right.currentHealth;
      return healthDelta !== 0 ? healthDelta : left.instanceId.localeCompare(right.instanceId);
    });
    return resolution(
      "cinderwell.rootcant.twinbark",
      pool.slice(0, 2).map((ally) => ({
        kind: "shield" as const,
        targetId: ally.instanceId,
        amount: scaled(130, input.starLevel),
        durationTicks: 40,
      })),
    );
  },

  "cinderwell.thornstep.briartrail": (input) => {
    const caster = requireCaster(input);
    const target = farthestEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.thornstep.briartrail", []);
    }
    const trailHits = livingEnemies(input, caster).filter(
      (enemy) => hexDistance(caster, enemy) <= hexDistance(caster, target),
    );
    return resolution("cinderwell.thornstep.briartrail", [
      {
        kind: "dash",
        casterId: caster.instanceId,
        destQ: target.hexQ,
        destR: target.hexR,
      },
      ...trailHits.map((enemy) => ({
        kind: "damage" as const,
        targetId: enemy.instanceId,
        amount: scaled(60, input.starLevel),
        damageType: "physical" as const,
      })),
    ]);
  },

  "cinderwell.skyreel.throughshot": (input) => {
    const caster = requireCaster(input);
    const primary = nearestEnemy(input, caster);
    if (primary === undefined) {
      return resolution("cinderwell.skyreel.throughshot", []);
    }
    const beyond = [...livingEnemies(input, caster)]
      .filter((enemy) => enemy.instanceId !== primary.instanceId)
      .sort((left, right) => hexDistance(caster, right) - hexDistance(caster, left))[0];
    const effects = [
      {
        kind: "damage" as const,
        targetId: primary.instanceId,
        amount: scaled(125, input.starLevel),
        damageType: "physical" as const,
      },
    ];
    if (beyond !== undefined) {
      effects.push({
        kind: "damage",
        targetId: beyond.instanceId,
        amount: scaled(75, input.starLevel),
        damageType: "physical",
      });
    }
    return resolution("cinderwell.skyreel.throughshot", effects);
  },

  "cinderwell.galebind.backgust": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    return emptyIfMissing("cinderwell.galebind.backgust", target, [
      { kind: "knockback", targetId: target?.instanceId ?? "", hexes: 1 },
      {
        kind: "damage",
        targetId: target?.instanceId ?? "",
        amount: scaled(105, input.starLevel),
        damageType: "magic",
      },
    ]);
  },

  "cinderwell.hollowfactor.wellcircle": (input) => {
    const caster = requireCaster(input);
    return resolution(
      "cinderwell.hollowfactor.wellcircle",
      adjacentUnits(caster, livingAllies(input, caster)).map((ally) => ({
        kind: "shield" as const,
        targetId: ally.instanceId,
        amount: scaled(110, input.starLevel),
        durationTicks: 35,
      })),
    );
  },

  "cinderwell.veilscrivener.inkhush": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    return emptyIfMissing("cinderwell.veilscrivener.inkhush", target, [
      { kind: "interrupt", targetId: target?.instanceId ?? "" },
      {
        kind: "damage",
        targetId: target?.instanceId ?? "",
        amount: scaled(60, input.starLevel),
        damageType: "magic",
      },
    ]);
  },

  "cinderwell.sunthread.warmstitch": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    const effects: AbilityEffect[] = [
      {
        kind: "shield",
        targetId: caster.instanceId,
        amount: scaled(90, input.starLevel),
        durationTicks: 30,
      },
    ];
    if (target !== undefined) {
      effects.unshift({
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(115, input.starLevel),
        damageType: "magic",
      });
    }
    return resolution("cinderwell.sunthread.warmstitch", effects);
  },

  "cinderwell.miragepick.heatstep": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.miragepick.heatstep", []);
    }
    return resolution("cinderwell.miragepick.heatstep", [
      {
        kind: "dash",
        casterId: caster.instanceId,
        destQ: target.hexQ + (target.hexQ - caster.hexQ),
        destR: target.hexR + (target.hexR - caster.hexR),
      },
      {
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(145, input.starLevel),
        damageType: "physical",
      },
    ]);
  },

  "cinderwell.rimeward.frostpulse": (input) => {
    const caster = requireCaster(input);
    return resolution(
      "cinderwell.rimeward.frostpulse",
      adjacentUnits(caster, livingEnemies(input, caster)).map((enemy) => ({
        kind: "root" as const,
        targetId: enemy.instanceId,
        durationTicks: 22,
      })),
    );
  },

  "cinderwell.hailquill.rimemark": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    return emptyIfMissing("cinderwell.hailquill.rimemark", target, [
      {
        kind: "mark",
        targetId: target?.instanceId ?? "",
        markId: "cinderwell-rimemark",
        durationTicks: 60,
      },
      {
        kind: "damage",
        targetId: target?.instanceId ?? "",
        amount: scaled(100, input.starLevel),
        damageType: "magic",
      },
    ]);
  },

  "cinderwell.orchardknife.sapcut": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.orchardknife.sapcut", []);
    }
    const amount = scaled(130, input.starLevel);
    return resolution("cinderwell.orchardknife.sapcut", [
      {
        kind: "damage",
        targetId: target.instanceId,
        amount,
        damageType: "physical",
      },
      {
        kind: "heal",
        targetId: caster.instanceId,
        amount: Math.round(amount * 0.4),
      },
    ]);
  },

  "cinderwell.duskpod.twinhatch": (input) => {
    const caster = requireCaster(input);
    return resolution("cinderwell.duskpod.twinhatch", [
      {
        kind: "summon",
        summonId: "cinderwell-dusk-seedling",
        hexQ: caster.hexQ + 1,
        hexR: caster.hexR,
        count: 1,
      },
      {
        kind: "summon",
        summonId: "cinderwell-dusk-seedling",
        hexQ: caster.hexQ - 1,
        hexR: caster.hexR,
        count: 1,
      },
    ]);
  },

  "cinderwell.brasschoir.kilnhymn": (input) => {
    const caster = requireCaster(input);
    return resolution(
      "cinderwell.brasschoir.kilnhymn",
      [caster, ...livingAllies(input, caster)].map((ally) => ({
        kind: "heal" as const,
        targetId: ally.instanceId,
        amount: scaled(55, input.starLevel),
      })),
    );
  },

  "cinderwell.glasswell.pairward": (input) => {
    const caster = requireCaster(input);
    const ally = lowestHealthAlly(input, caster, false);
    const effects = [
      {
        kind: "shield" as const,
        targetId: caster.instanceId,
        amount: scaled(120, input.starLevel),
        durationTicks: 40,
      },
    ];
    if (ally !== undefined) {
      effects.push({
        kind: "shield",
        targetId: ally.instanceId,
        amount: scaled(120, input.starLevel),
        durationTicks: 40,
      });
    }
    return resolution("cinderwell.glasswell.pairward", effects);
  },
};
