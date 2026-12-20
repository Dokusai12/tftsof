import {
  adjacentUnits,
  emptyIfMissing,
  farthestEnemy,
  hexDistance,
  highestAttackDamageEnemy,
  livingEnemies,
  lowestHealthAlly,
  nearestEnemy,
  requireCaster,
  resolution,
  scaled,
} from "../roster/ability-runtime.js";
import type { AbilityEffect, AbilityHandler } from "../roster/types.js";

export const cost3Handlers: Readonly<Record<string, AbilityHandler>> = {
  "cinderwell.forgecantor.emberdetonate": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.forgecantor.emberdetonate", []);
    }
    return resolution("cinderwell.forgecantor.emberdetonate", [
      {
        kind: "mark",
        targetId: target.instanceId,
        markId: "cinderwell-emberbrand",
        durationTicks: 10,
      },
      {
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(180, input.starLevel),
        damageType: "magic",
      },
      ...adjacentUnits(target, livingEnemies(input, caster))
        .filter((enemy) => enemy.instanceId !== target.instanceId)
        .map((enemy) => ({
          kind: "damage" as const,
          targetId: enemy.instanceId,
          amount: scaled(70, input.starLevel),
          damageType: "magic" as const,
        })),
    ]);
  },

  "cinderwell.anvilwake.groundslam": (input) => {
    const caster = requireCaster(input);
    return resolution(
      "cinderwell.anvilwake.groundslam",
      livingEnemies(input, caster)
        .filter((enemy) => hexDistance(caster, enemy) <= 2)
        .map((enemy) => ({
          kind: "damage" as const,
          targetId: enemy.instanceId,
          amount: scaled(140, input.starLevel),
          damageType: "physical" as const,
        })),
    );
  },

  "cinderwell.reefbinder.saltether": (input) => {
    const caster = requireCaster(input);
    const enemies = [...livingEnemies(input, caster)].sort((left, right) => {
      const distanceDelta = hexDistance(caster, left) - hexDistance(caster, right);
      return distanceDelta !== 0 ? distanceDelta : left.instanceId.localeCompare(right.instanceId);
    });
    const first = enemies[0];
    const second = enemies[1];
    if (first === undefined) {
      return resolution("cinderwell.reefbinder.saltether", []);
    }
    if (second === undefined) {
      return resolution("cinderwell.reefbinder.saltether", [
        {
          kind: "damage",
          targetId: first.instanceId,
          amount: scaled(110, input.starLevel),
          damageType: "magic",
        },
      ]);
    }
    return resolution("cinderwell.reefbinder.saltether", [
      {
        kind: "tether",
        targetIdA: first.instanceId,
        targetIdB: second.instanceId,
        durationTicks: 40,
      },
      {
        kind: "damage",
        targetId: first.instanceId,
        amount: scaled(90, input.starLevel),
        damageType: "magic",
      },
      {
        kind: "damage",
        targetId: second.instanceId,
        amount: scaled(90, input.starLevel),
        damageType: "magic",
      },
    ]);
  },

  "cinderwell.canopyshot.needlerain": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.canopyshot.needlerain", []);
    }
    const cluster = [
      target,
      ...adjacentUnits(target, livingEnemies(input, caster)).filter(
        (enemy) => enemy.instanceId !== target.instanceId,
      ),
    ];
    return resolution(
      "cinderwell.canopyshot.needlerain",
      cluster.map((enemy) => ({
        kind: "damage" as const,
        targetId: enemy.instanceId,
        amount: scaled(95, input.starLevel),
        damageType: "physical" as const,
      })),
    );
  },

  "cinderwell.grovewarden.heartroot": (input) => {
    const caster = requireCaster(input);
    return resolution("cinderwell.grovewarden.heartroot", [
      { kind: "root", targetId: caster.instanceId, durationTicks: 35 },
      {
        kind: "shield",
        targetId: caster.instanceId,
        amount: scaled(280, input.starLevel),
        durationTicks: 50,
      },
    ]);
  },

  "cinderwell.loommarshal.carrycut": (input) => {
    const caster = requireCaster(input);
    const target = highestAttackDamageEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.loommarshal.carrycut", []);
    }
    return resolution("cinderwell.loommarshal.carrycut", [
      {
        kind: "dash",
        casterId: caster.instanceId,
        destQ: target.hexQ,
        destR: target.hexR + 1,
      },
      {
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(190, input.starLevel),
        damageType: "physical",
      },
    ]);
  },

  "cinderwell.cloudbinder.liftveil": (input) => {
    const caster = requireCaster(input);
    const ally = lowestHealthAlly(input, caster, true);
    return emptyIfMissing("cinderwell.cloudbinder.liftveil", ally, [
      {
        kind: "untargetable",
        targetId: ally?.instanceId ?? caster.instanceId,
        durationTicks: 20,
      },
    ]);
  },

  "cinderwell.courtbailiff.writtaunt": (input) => {
    const caster = requireCaster(input);
    const target = highestAttackDamageEnemy(input, caster);
    const effects: AbilityEffect[] = [
      {
        kind: "shield",
        targetId: caster.instanceId,
        amount: scaled(160, input.starLevel),
        durationTicks: 35,
      },
    ];
    if (target !== undefined) {
      effects.unshift({
        kind: "taunt",
        targetId: target.instanceId,
        durationTicks: 30,
      });
    }
    return resolution("cinderwell.courtbailiff.writtaunt", effects);
  },

  "cinderwell.nightledger.armorseize": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.nightledger.armorseize", []);
    }
    const seized = Math.max(4, Math.round(target.armor * 0.3));
    return resolution("cinderwell.nightledger.armorseize", [
      {
        kind: "modify_stat",
        targetId: target.instanceId,
        stat: "armor",
        delta: -seized,
        durationTicks: 45,
      },
      {
        kind: "shield",
        targetId: caster.instanceId,
        amount: seized * 8,
        durationTicks: 45,
      },
    ]);
  },

  "cinderwell.dunelens.farflare": (input) => {
    const caster = requireCaster(input);
    const target = farthestEnemy(input, caster);
    return emptyIfMissing("cinderwell.dunelens.farflare", target, [
      {
        kind: "damage",
        targetId: target?.instanceId ?? "",
        amount: scaled(210, input.starLevel),
        damageType: "magic",
      },
    ]);
  },

  "cinderwell.heatmirage.falsebody": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    const effects: AbilityEffect[] = [
      {
        kind: "summon",
        summonId: "cinderwell-heat-falsebody",
        hexQ: caster.hexQ + 1,
        hexR: caster.hexR,
        count: 1,
      },
    ];
    if (target !== undefined) {
      effects.push({
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(130, input.starLevel),
        damageType: "magic",
      });
    }
    return resolution("cinderwell.heatmirage.falsebody", effects);
  },

  "cinderwell.kilnrime.latefrost": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    return emptyIfMissing("cinderwell.kilnrime.latefrost", target, [
      {
        kind: "delayed_damage",
        targetId: target?.instanceId ?? "",
        amount: scaled(220, input.starLevel),
        delayTicks: 20,
        damageType: "magic",
      },
    ]);
  },

  "cinderwell.northloom.iceline": (input) => {
    const caster = requireCaster(input);
    const target = farthestEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.northloom.iceline", []);
    }
    return resolution("cinderwell.northloom.iceline", [
      {
        kind: "dash",
        casterId: caster.instanceId,
        destQ: target.hexQ,
        destR: target.hexR,
      },
      ...livingEnemies(input, caster)
        .filter((enemy) => enemy.hexQ === caster.hexQ || enemy.hexR === caster.hexR)
        .map((enemy) => ({
          kind: "damage" as const,
          targetId: enemy.instanceId,
          amount: scaled(100, input.starLevel),
          damageType: "physical" as const,
        })),
    ]);
  },

  "cinderwell.thornchoir.briarspread": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.thornchoir.briarspread", []);
    }
    return resolution("cinderwell.thornchoir.briarspread", [
      {
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(150, input.starLevel),
        damageType: "magic",
      },
      ...adjacentUnits(target, livingEnemies(input, caster))
        .filter((enemy) => enemy.instanceId !== target.instanceId)
        .map((enemy) => ({
          kind: "damage" as const,
          targetId: enemy.instanceId,
          amount: scaled(70, input.starLevel),
          damageType: "magic" as const,
        })),
    ]);
  },

  "cinderwell.moonlace.sharelace": (input) => {
    const caster = requireCaster(input);
    const ally = lowestHealthAlly(input, caster, false);
    const amount = scaled(180, input.starLevel);
    if (ally === undefined) {
      return resolution("cinderwell.moonlace.sharelace", [
        { kind: "heal", targetId: caster.instanceId, amount },
      ]);
    }
    return resolution("cinderwell.moonlace.sharelace", [
      { kind: "heal", targetId: ally.instanceId, amount },
      { kind: "heal", targetId: caster.instanceId, amount: Math.round(amount / 2) },
    ]);
  },

  "cinderwell.tidefoil.glassriposte": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    return emptyIfMissing("cinderwell.tidefoil.glassriposte", target, [
      {
        kind: "damage",
        targetId: target?.instanceId ?? "",
        amount: scaled(120, input.starLevel),
        damageType: "physical",
      },
      {
        kind: "damage",
        targetId: target?.instanceId ?? "",
        amount: scaled(100, input.starLevel),
        damageType: "magic",
      },
    ]);
  },
};
