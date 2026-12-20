import {
  adjacentUnits,
  emptyIfMissing,
  farthestEnemy,
  hexDistance,
  livingEnemies,
  lowestHealthAlly,
  nearestEnemy,
  requireCaster,
  resolution,
  scaled,
} from "../roster/ability-runtime.js";
import type { AbilityHandler } from "../roster/types.js";

export const cost1Handlers: Readonly<Record<string, AbilityHandler>> = {
  "cinderwell.wicklet.sparkwick": (input) => {
    const caster = requireCaster(input);
    const primary = nearestEnemy(input, caster);
    if (primary === undefined) {
      return resolution("cinderwell.wicklet.sparkwick", []);
    }
    const effects = [
      {
        kind: "damage" as const,
        targetId: primary.instanceId,
        amount: scaled(90, input.starLevel),
        damageType: "physical" as const,
      },
    ];
    if (primary.currentHealth * 2 < primary.maxHealth) {
      const secondary = livingEnemies(input, caster).find(
        (enemy) => enemy.instanceId !== primary.instanceId,
      );
      if (secondary !== undefined) {
        effects.push({
          kind: "damage",
          targetId: secondary.instanceId,
          amount: scaled(45, input.starLevel),
          damageType: "physical",
        });
      }
    }
    return resolution("cinderwell.wicklet.sparkwick", effects);
  },

  "cinderwell.brasslet.plateclick": (input) => {
    const caster = requireCaster(input);
    const effects = [
      {
        kind: "shield" as const,
        targetId: caster.instanceId,
        amount: scaled(140, input.starLevel),
        durationTicks: 40,
      },
      ...adjacentUnits(caster, livingEnemies(input, caster)).map((enemy) => ({
        kind: "taunt" as const,
        targetId: enemy.instanceId,
        durationTicks: 20,
      })),
    ];
    return resolution("cinderwell.brasslet.plateclick", effects);
  },

  "cinderwell.glasskip.shardseed": (input) => {
    const caster = requireCaster(input);
    const toward = nearestEnemy(input, caster);
    const hexQ = toward === undefined ? caster.hexQ + 1 : caster.hexQ + Math.sign(toward.hexQ - caster.hexQ || 1);
    const hexR = toward === undefined ? caster.hexR : caster.hexR + Math.sign(toward.hexR - caster.hexR);
    return resolution("cinderwell.glasskip.shardseed", [
      {
        kind: "summon",
        summonId: "cinderwell-shard-mite",
        hexQ,
        hexR,
        count: 1,
      },
    ]);
  },

  "cinderwell.foamstep.undertow": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.foamstep.undertow", []);
    }
    return resolution("cinderwell.foamstep.undertow", [
      {
        kind: "dash",
        casterId: caster.instanceId,
        destQ: target.hexQ + Math.sign(target.hexQ - caster.hexQ || 1),
        destR: target.hexR + Math.sign(target.hexR - caster.hexR),
      },
      {
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(110, input.starLevel),
        damageType: "physical",
      },
    ]);
  },

  "cinderwell.sapweaver.greenhush": (input) => {
    const caster = requireCaster(input);
    const target = lowestHealthAlly(input, caster, true);
    return emptyIfMissing("cinderwell.sapweaver.greenhush", target, [
      {
        kind: "heal",
        targetId: target?.instanceId ?? caster.instanceId,
        amount: scaled(120, input.starLevel),
      },
    ]);
  },

  "cinderwell.mossanvil.rootbrace": (input) => {
    const caster = requireCaster(input);
    return resolution("cinderwell.mossanvil.rootbrace", [
      { kind: "root", targetId: caster.instanceId, durationTicks: 30 },
      {
        kind: "modify_stat",
        targetId: caster.instanceId,
        stat: "armor",
        delta: scaled(18, input.starLevel),
        durationTicks: 40,
      },
    ]);
  },

  "cinderwell.loomkit.crosswind": (input) => {
    const caster = requireCaster(input);
    const primary = nearestEnemy(input, caster);
    if (primary === undefined) {
      return resolution("cinderwell.loomkit.crosswind", []);
    }
    const clip = livingEnemies(input, caster).find(
      (enemy) => enemy.instanceId !== primary.instanceId && hexDistance(primary, enemy) === 1,
    );
    const effects = [
      {
        kind: "damage" as const,
        targetId: primary.instanceId,
        amount: scaled(100, input.starLevel),
        damageType: "physical" as const,
      },
    ];
    if (clip !== undefined) {
      effects.push({
        kind: "damage",
        targetId: clip.instanceId,
        amount: scaled(50, input.starLevel),
        damageType: "physical",
      });
    }
    return resolution("cinderwell.loomkit.crosswind", effects);
  },

  "cinderwell.draftpage.paperstorm": (input) => {
    const caster = requireCaster(input);
    return resolution(
      "cinderwell.draftpage.paperstorm",
      adjacentUnits(caster, livingEnemies(input, caster)).map((enemy) => ({
        kind: "damage" as const,
        targetId: enemy.instanceId,
        amount: scaled(70, input.starLevel),
        damageType: "magic" as const,
      })),
    );
  },

  "cinderwell.hollowpip.coinstab": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.hollowpip.coinstab", []);
    }
    const wounded = target.currentHealth * 2 < target.maxHealth;
    return resolution("cinderwell.hollowpip.coinstab", [
      {
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(wounded ? 160 : 95, input.starLevel),
        damageType: "physical",
      },
    ]);
  },

  "cinderwell.courtmote.writmark": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    return emptyIfMissing("cinderwell.courtmote.writmark", target, [
      {
        kind: "mark",
        targetId: target?.instanceId ?? "",
        markId: "cinderwell-writmark",
        durationTicks: 50,
      },
    ]);
  },

  "cinderwell.sunmote.glarebolt": (input) => {
    const caster = requireCaster(input);
    const target = farthestEnemy(input, caster);
    if (target === undefined) {
      return resolution("cinderwell.sunmote.glarebolt", []);
    }
    const isolated = adjacentUnits(target, livingEnemies(input, caster)).length === 0;
    return resolution("cinderwell.sunmote.glarebolt", [
      {
        kind: "damage",
        targetId: target.instanceId,
        amount: scaled(isolated ? 150 : 100, input.starLevel),
        damageType: "magic",
      },
    ]);
  },

  "cinderwell.dunewick.sandbar": (input) => {
    const caster = requireCaster(input);
    const missing = Math.max(0, caster.maxHealth - caster.currentHealth);
    return resolution("cinderwell.dunewick.sandbar", [
      {
        kind: "shield",
        targetId: caster.instanceId,
        amount: scaled(80, input.starLevel) + Math.round(missing * 0.25),
        durationTicks: 45,
      },
    ]);
  },

  "cinderwell.frostnib.rimebite": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    return emptyIfMissing("cinderwell.frostnib.rimebite", target, [
      {
        kind: "damage",
        targetId: target?.instanceId ?? "",
        amount: scaled(85, input.starLevel),
        damageType: "physical",
      },
      {
        kind: "modify_stat",
        targetId: target?.instanceId ?? "",
        stat: "attackDamage",
        delta: -scaled(8, input.starLevel),
        durationTicks: 35,
      },
    ]);
  },

  "cinderwell.rimepage.coldscript": (input) => {
    const caster = requireCaster(input);
    const target = nearestEnemy(input, caster);
    return emptyIfMissing("cinderwell.rimepage.coldscript", target, [
      {
        kind: "root",
        targetId: target?.instanceId ?? "",
        durationTicks: 25,
      },
    ]);
  },

  "cinderwell.nightseed.moonpod": (input) => {
    const caster = requireCaster(input);
    const ally = lowestHealthAlly(input, caster, false) ?? caster;
    return resolution("cinderwell.nightseed.moonpod", [
      {
        kind: "summon",
        summonId: "cinderwell-moon-pod",
        hexQ: ally.hexQ,
        hexR: ally.hexR + 1,
        count: 1,
      },
      {
        kind: "heal",
        targetId: ally.instanceId,
        amount: scaled(90, input.starLevel),
      },
    ]);
  },
};
