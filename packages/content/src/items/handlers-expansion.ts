import { CINDERWELL_COMPLETED_ITEMS } from "./completed.js";
import { CINDERWELL_COMPONENTS } from "./components.js";
import { CINDERWELL_EMBLEMS } from "./emblems.js";
import { CINDERWELL_EXTRA_ARTIFACTS, CINDERWELL_EXTRA_RADIANTS } from "./expansion.js";
import {
  farthestEnemy,
  hexDistance,
  livingAllies,
  livingEnemies,
  lowestHealthAlly,
  nearestEnemy,
  onlyTriggers,
  requireHolder,
  resolution,
  stat,
} from "./runtime.js";
import { CINDERWELL_ARTIFACTS, CINDERWELL_RADIANTS } from "./specials.js";
import type { ItemEffect, ItemHandler, ItemUnitView } from "./types.js";

function emblem(
  handlerId: string,
  traitId: string,
  extras: (holder: ItemUnitView) => readonly ItemEffect[],
  extraTriggers: readonly ("cast" | "attack")[] = [],
  onExtra?: (holder: ItemUnitView, trigger: "cast" | "attack") => readonly ItemEffect[],
): ItemHandler {
  return (input) => {
    const holder = requireHolder(input);
    if (input.trigger === "equip" || input.trigger === "combat_start") {
      return resolution(handlerId, [
        { kind: "grant_trait", targetId: holder.instanceId, traitId },
        ...extras(holder),
      ]);
    }
    if ((input.trigger === "cast" || input.trigger === "attack") && extraTriggers.includes(input.trigger) && onExtra) {
      return resolution(handlerId, onExtra(holder, input.trigger));
    }
    return resolution(handlerId, []);
  };
}

export const expansionEmblemHandlers: Readonly<Record<string, ItemHandler>> = {
  "cinderwell.item.tideglass_emblem": emblem("cinderwell.item.tideglass_emblem", "cinderwell-tideglass", (holder) => [
    stat(holder.instanceId, "magicResist", 16),
    stat(holder.instanceId, "startingMana", 8),
  ]),
  "cinderwell.item.rootchoir_emblem": emblem("cinderwell.item.rootchoir_emblem", "cinderwell-rootchoir", (holder) => [
    stat(holder.instanceId, "maxHealth", 180),
  ]),
  "cinderwell.item.skyloom_emblem": emblem("cinderwell.item.skyloom_emblem", "cinderwell-skyloom", (holder) => [
    stat(holder.instanceId, "attackSpeedPercent", 14),
  ]),
  "cinderwell.item.hollowcourt_emblem": emblem("cinderwell.item.hollowcourt_emblem", "cinderwell-hollowcourt", (holder) => [
    stat(holder.instanceId, "attackDamage", 10),
    stat(holder.instanceId, "abilityPower", 10),
  ]),
  "cinderwell.item.sunvein_emblem": emblem(
    "cinderwell.item.sunvein_emblem",
    "cinderwell-sunvein",
    (holder) => [stat(holder.instanceId, "abilityPower", 12)],
    ["cast"],
    (holder) => [{ kind: "grant_mana", targetId: holder.instanceId, amount: 6 }],
  ),
  "cinderwell.item.frostkiln_emblem": emblem("cinderwell.item.frostkiln_emblem", "cinderwell-frostkiln", (holder) => [
    stat(holder.instanceId, "armor", 18),
  ]),
  "cinderwell.item.nightorchard_emblem": emblem(
    "cinderwell.item.nightorchard_emblem",
    "cinderwell-nightorchard",
    (holder) => [stat(holder.instanceId, "critChancePercent", 14)],
  ),
  "cinderwell.item.veinrunner_emblem": emblem("cinderwell.item.veinrunner_emblem", "cinderwell-veinrunner", (holder) => [
    stat(holder.instanceId, "attackDamage", 12),
    stat(holder.instanceId, "dodgeChancePercent", 10),
  ]),
  "cinderwell.item.kindler_emblem": emblem("cinderwell.item.kindler_emblem", "cinderwell-kindler", (holder) => [
    stat(holder.instanceId, "abilityPower", 16),
  ]),
  "cinderwell.item.prismthread_emblem": emblem("cinderwell.item.prismthread_emblem", "cinderwell-prismthread", (holder) => [
    stat(holder.instanceId, "armor", 10),
    stat(holder.instanceId, "magicResist", 10),
  ]),
  "cinderwell.item.firsthearth_emblem": emblem("cinderwell.item.firsthearth_emblem", "cinderwell-firsthearth", (holder) => [
    stat(holder.instanceId, "attackDamage", 24),
    stat(holder.instanceId, "maxHealth", 120),
  ]),
};

function startOr(
  handlerId: string,
  start: (holder: ItemUnitView, input: Parameters<ItemHandler>[0]) => readonly ItemEffect[],
  other?: (holder: ItemUnitView, input: Parameters<ItemHandler>[0]) => readonly ItemEffect[] | null,
): ItemHandler {
  return (input) => {
    const holder = requireHolder(input);
    if (input.trigger === "equip" || input.trigger === "combat_start") {
      return resolution(handlerId, start(holder, input));
    }
    if (other) {
      const effects = other(holder, input);
      if (effects !== null) {
        return resolution(handlerId, effects);
      }
    }
    return resolution(handlerId, []);
  };
}

export const expansionRadiantHandlers: Readonly<Record<string, ItemHandler>> = {
  "cinderwell.item.cinderforged_twinbark": onlyTriggers(
    "cinderwell.item.cinderforged_twinbark",
    ["equip", "combat_start"],
    (_input, holder) => [
      stat(holder.instanceId, "armor", 66),
      { kind: "shield", targetId: holder.instanceId, amount: 280, durationTicks: 90 },
    ],
  ),
  "cinderwell.item.cinderforged_twinglass": startOr(
    "cinderwell.item.cinderforged_twinglass",
    (holder) => [stat(holder.instanceId, "magicResist", 66)],
    (holder, input) =>
      input.trigger === "tick" && input.tick > 0 && input.tick % 30 === 0
        ? [{ kind: "shield", targetId: holder.instanceId, amount: 140, durationTicks: 30 }]
        : null,
  ),
  "cinderwell.item.cinderforged_twinember": startOr(
    "cinderwell.item.cinderforged_twinember",
    (holder) => [stat(holder.instanceId, "abilityPower", 66)],
    (holder, input) =>
      input.trigger === "cast" && input.stacks === 0
        ? [stat(holder.instanceId, "abilityPower", 35), { kind: "add_stack", stackId: "cf_twinember", delta: 1, max: 1 }]
        : null,
  ),
  "cinderwell.item.cinderforged_twincadence": startOr(
    "cinderwell.item.cinderforged_twincadence",
    (holder) => [stat(holder.instanceId, "attackSpeedPercent", 54)],
    (holder, input) => {
      if (input.trigger !== "attack") {
        return null;
      }
      const next = Math.min(10, input.stacks + 1);
      return [
        { kind: "add_stack", stackId: "cf_twincadence", delta: 1, max: 10 },
        stat(holder.instanceId, "attackSpeedPercent", next * 5),
      ];
    },
  ),
  "cinderwell.item.cinderforged_twinlatch": startOr(
    "cinderwell.item.cinderforged_twinlatch",
    (holder) => [
      stat(holder.instanceId, "critChancePercent", 40),
      stat(holder.instanceId, "dodgeChancePercent", 30),
    ],
    (holder, input) =>
      input.trigger === "attack" && input.lastCrit
        ? [{ kind: "shield", targetId: holder.instanceId, amount: 110, durationTicks: 25 }]
        : null,
  ),
  "cinderwell.item.cinderforged_twinwell": startOr(
    "cinderwell.item.cinderforged_twinwell",
    (holder) => [stat(holder.instanceId, "startingMana", 60), stat(holder.instanceId, "manaPerAttack", 22)],
    (holder, input) => {
      if (input.trigger === "attack") {
        return [{ kind: "grant_mana", targetId: holder.instanceId, amount: 22 }];
      }
      if (input.trigger === "hit_taken") {
        return [{ kind: "grant_mana", targetId: holder.instanceId, amount: 10 }];
      }
      return null;
    },
  ),
  "cinderwell.item.cinderforged_twinscale": startOr(
    "cinderwell.item.cinderforged_twinscale",
    (holder) => [stat(holder.instanceId, "maxHealth", 480)],
    (holder, input) =>
      input.trigger === "hit_taken"
        ? [{ kind: "damage_reduction", targetId: holder.instanceId, amount: 42, hits: 1 }]
        : null,
  ),
  "cinderwell.item.cinderforged_rivetcleaver": startOr(
    "cinderwell.item.cinderforged_rivetcleaver",
    (holder) => [stat(holder.instanceId, "attackDamage", 28), stat(holder.instanceId, "armor", 34)],
    (_holder, input) => {
      if (input.trigger !== "attack") {
        return null;
      }
      const target = nearestEnemy(input, requireHolder(input));
      return target === undefined
        ? []
        : [{ kind: "shred", targetId: target.instanceId, stat: "armor", amount: 14, durationTicks: 40 }];
    },
  ),
  "cinderwell.item.cinderforged_glassbrand": startOr(
    "cinderwell.item.cinderforged_glassbrand",
    (holder) => [stat(holder.instanceId, "attackDamage", 28), stat(holder.instanceId, "magicResist", 34)],
    (_holder, input) => {
      if (input.trigger !== "attack") {
        return null;
      }
      const target = nearestEnemy(input, requireHolder(input));
      return target === undefined ? [] : [{ kind: "damage", targetId: target.instanceId, amount: 38, damageType: "magic" }];
    },
  ),
  "cinderwell.item.cinderforged_bloodkiln": onlyTriggers(
    "cinderwell.item.cinderforged_bloodkiln",
    ["equip", "combat_start"],
    (_input, holder) => [
      stat(holder.instanceId, "attackDamage", 28),
      stat(holder.instanceId, "maxHealth", 340),
      { kind: "omnivamp_percent", targetId: holder.instanceId, percent: 28 },
    ],
  ),
  "cinderwell.item.cinderforged_hexedge": startOr(
    "cinderwell.item.cinderforged_hexedge",
    (holder) => [stat(holder.instanceId, "attackDamage", 28), stat(holder.instanceId, "abilityPower", 34)],
    (holder, input) =>
      input.trigger === "attack" && input.stacks < 12
        ? [{ kind: "add_stack", stackId: "cf_hexedge", delta: 1, max: 12 }, stat(holder.instanceId, "abilityPower", 5)]
        : null,
  ),
  "cinderwell.item.cinderforged_critkiln": startOr(
    "cinderwell.item.cinderforged_critkiln",
    (holder) => [
      stat(holder.instanceId, "attackDamage", 28),
      stat(holder.instanceId, "critChancePercent", 22),
      stat(holder.instanceId, "dodgeChancePercent", 16),
    ],
    (_holder, input) => {
      if (input.trigger !== "attack" || !input.lastCrit) {
        return null;
      }
      const target = nearestEnemy(input, requireHolder(input));
      return target === undefined ? [] : [{ kind: "damage", targetId: target.instanceId, amount: 85, damageType: "true" }];
    },
  ),
  "cinderwell.item.cinderforged_manakiln": startOr(
    "cinderwell.item.cinderforged_manakiln",
    (holder) => [
      stat(holder.instanceId, "attackDamage", 28),
      stat(holder.instanceId, "startingMana", 30),
      stat(holder.instanceId, "manaPerAttack", 12),
    ],
    (holder, input) => {
      if (input.trigger === "cast") {
        return [{ kind: "add_stack", stackId: "cf_manakiln", delta: 1, max: 1 }];
      }
      if (input.trigger === "attack" && input.stacks > 0) {
        return [
          { kind: "grant_mana", targetId: holder.instanceId, amount: 12 },
          stat(holder.instanceId, "attackDamage", 40, 1),
          { kind: "add_stack", stackId: "cf_manakiln", delta: -1, max: 1 },
        ];
      }
      if (input.trigger === "attack") {
        return [{ kind: "grant_mana", targetId: holder.instanceId, amount: 12 }];
      }
      return null;
    },
  ),
  "cinderwell.item.cinderforged_bracedge": startOr(
    "cinderwell.item.cinderforged_bracedge",
    (holder) => [
      stat(holder.instanceId, "attackDamage", 28),
      stat(holder.instanceId, "maxHealth", 240),
      { kind: "damage_reduction", targetId: holder.instanceId, amount: 18, hits: 4 },
    ],
    (_holder, input) => {
      if (input.trigger === "hit_taken") {
        return [{ kind: "add_stack", stackId: "cf_bracedge", delta: 1, max: 1 }];
      }
      if (input.trigger === "attack" && input.stacks > 0) {
        const target = nearestEnemy(input, requireHolder(input));
        if (target === undefined) {
          return [];
        }
        return [
          { kind: "damage", targetId: target.instanceId, amount: 48, damageType: "physical" },
          { kind: "add_stack", stackId: "cf_bracedge", delta: -1, max: 1 },
        ];
      }
      return null;
    },
  ),
  "cinderwell.item.cinderforged_twinward": onlyTriggers(
    "cinderwell.item.cinderforged_twinward",
    ["equip", "combat_start"],
    (input, holder) => {
      const effects: ItemEffect[] = [stat(holder.instanceId, "armor", 34), stat(holder.instanceId, "magicResist", 34)];
      if (input.trigger === "combat_start") {
        for (const ally of livingAllies(input, holder)) {
          if (hexDistance(holder, ally) === 1) {
            effects.push(stat(ally.instanceId, "armor", 20), stat(ally.instanceId, "magicResist", 20));
          }
        }
      }
      return effects;
    },
  ),
  "cinderwell.item.cinderforged_barkheart": startOr(
    "cinderwell.item.cinderforged_barkheart",
    (holder) => [stat(holder.instanceId, "armor", 34), stat(holder.instanceId, "maxHealth", 340)],
    (holder, input) =>
      input.trigger === "hit_taken" && input.stacks === 0 && holder.currentHealth * 2 < holder.maxHealth
        ? [
            { kind: "shield", targetId: holder.instanceId, amount: 320, durationTicks: 50 },
            { kind: "add_stack", stackId: "cf_barkheart", delta: 1, max: 1 },
          ]
        : null,
  ),
  "cinderwell.item.cinderforged_platehex": startOr(
    "cinderwell.item.cinderforged_platehex",
    (holder) => [stat(holder.instanceId, "armor", 34), stat(holder.instanceId, "abilityPower", 34)],
    (holder, input) =>
      input.trigger === "hit_taken" && input.lastDamageType === "magic" && input.stacks < 6
        ? [stat(holder.instanceId, "abilityPower", 12), { kind: "add_stack", stackId: "cf_platehex", delta: 1, max: 6 }]
        : null,
  ),
  "cinderwell.item.cinderforged_cadenceplate": startOr(
    "cinderwell.item.cinderforged_cadenceplate",
    (holder) => [stat(holder.instanceId, "armor", 34), stat(holder.instanceId, "attackSpeedPercent", 28)],
    (holder, input) =>
      input.trigger === "attack" && input.stacks > 0 ? [stat(holder.instanceId, "attackSpeedPercent", 10, 20)] : null,
  ),
  "cinderwell.item.cinderforged_latchplate": startOr(
    "cinderwell.item.cinderforged_latchplate",
    (holder) => [
      stat(holder.instanceId, "armor", 34),
      stat(holder.instanceId, "critChancePercent", 22),
      stat(holder.instanceId, "dodgeChancePercent", 16),
    ],
    (holder, input) => (input.trigger === "dodge" ? [stat(holder.instanceId, "armor", 16, 30)] : null),
  ),
  "cinderwell.item.cinderforged_wellplate": startOr(
    "cinderwell.item.cinderforged_wellplate",
    (holder) => [
      stat(holder.instanceId, "armor", 34),
      stat(holder.instanceId, "startingMana", 30),
      stat(holder.instanceId, "manaPerAttack", 12),
    ],
    (holder, input) => {
      if (input.trigger === "attack") {
        return [{ kind: "grant_mana", targetId: holder.instanceId, amount: 12 }];
      }
      if (input.trigger === "hit_taken" && input.lastDamageType === "physical") {
        return [{ kind: "grant_mana", targetId: holder.instanceId, amount: 16 }];
      }
      return null;
    },
  ),
  "cinderwell.item.cinderforged_scaleplate": startOr(
    "cinderwell.item.cinderforged_scaleplate",
    (holder) => [
      stat(holder.instanceId, "armor", 34),
      stat(holder.instanceId, "maxHealth", 240),
      { kind: "damage_reduction", targetId: holder.instanceId, amount: 18, hits: 4 },
    ],
    (holder, input) =>
      input.trigger === "hit_taken" && input.stacks < 5
        ? [stat(holder.instanceId, "armor", 10), { kind: "add_stack", stackId: "cf_scaleplate", delta: 1, max: 5 }]
        : null,
  ),
  "cinderwell.item.cinderforged_glassheart": startOr(
    "cinderwell.item.cinderforged_glassheart",
    (holder) => [stat(holder.instanceId, "magicResist", 34), stat(holder.instanceId, "maxHealth", 340)],
    (holder, input) =>
      input.trigger === "hit_taken" && input.lastDamageType === "magic"
        ? [{ kind: "heal", targetId: holder.instanceId, amount: 26 }]
        : null,
  ),
  "cinderwell.item.cinderforged_hexward": startOr(
    "cinderwell.item.cinderforged_hexward",
    (holder) => [stat(holder.instanceId, "magicResist", 34), stat(holder.instanceId, "abilityPower", 34)],
    (holder, input) =>
      input.trigger === "hit_taken" && input.lastDamageType === "magic" && input.stacks === 0
        ? [
            { kind: "damage_reduction", targetId: holder.instanceId, amount: 130, hits: 1 },
            { kind: "add_stack", stackId: "cf_hexward", delta: 1, max: 1 },
          ]
        : null,
  ),
  "cinderwell.item.cinderforged_cadenceward": startOr(
    "cinderwell.item.cinderforged_cadenceward",
    (holder) => [stat(holder.instanceId, "magicResist", 34), stat(holder.instanceId, "attackSpeedPercent", 28)],
    (holder, input) =>
      input.trigger === "hit_taken" && input.lastDamageType === "magic"
        ? [stat(holder.instanceId, "attackSpeedPercent", 18, 25)]
        : null,
  ),
  "cinderwell.item.cinderforged_latchward": startOr(
    "cinderwell.item.cinderforged_latchward",
    (holder) => [
      stat(holder.instanceId, "magicResist", 34),
      stat(holder.instanceId, "critChancePercent", 22),
      stat(holder.instanceId, "dodgeChancePercent", 16),
    ],
    (_holder, input) => {
      if (input.trigger !== "attack" || !input.lastCrit) {
        return null;
      }
      const target = nearestEnemy(input, requireHolder(input));
      return target === undefined
        ? []
        : [{ kind: "shred", targetId: target.instanceId, stat: "magicResist", amount: 16, durationTicks: 40 }];
    },
  ),
  "cinderwell.item.cinderforged_wellglass": startOr(
    "cinderwell.item.cinderforged_wellglass",
    (holder) => [
      stat(holder.instanceId, "magicResist", 34),
      stat(holder.instanceId, "startingMana", 30),
      stat(holder.instanceId, "manaPerAttack", 12),
    ],
    (holder, input) => {
      if (input.trigger === "attack") {
        return [{ kind: "grant_mana", targetId: holder.instanceId, amount: 12 }];
      }
      if (input.trigger === "hit_taken" && input.lastDamageType === "magic") {
        return [{ kind: "grant_mana", targetId: holder.instanceId, amount: 18 }];
      }
      return null;
    },
  ),
  "cinderwell.item.cinderforged_scaleward": startOr(
    "cinderwell.item.cinderforged_scaleward",
    (holder) => [
      stat(holder.instanceId, "magicResist", 34),
      stat(holder.instanceId, "maxHealth", 240),
      { kind: "damage_reduction", targetId: holder.instanceId, amount: 18, hits: 4 },
    ],
    (holder, input) =>
      input.trigger === "hit_taken" && input.lastDamageType === "magic"
        ? [{ kind: "damage_reduction", targetId: holder.instanceId, amount: 16, hits: 1 }]
        : null,
  ),
  "cinderwell.item.cinderforged_hearthhex": startOr(
    "cinderwell.item.cinderforged_hearthhex",
    (holder) => [stat(holder.instanceId, "maxHealth", 340), stat(holder.instanceId, "abilityPower", 34)],
    (holder, input) => (input.trigger === "cast" ? [{ kind: "heal", targetId: holder.instanceId, amount: 44 }] : null),
  ),
  "cinderwell.item.cinderforged_cadenceheart": onlyTriggers(
    "cinderwell.item.cinderforged_cadenceheart",
    ["equip", "combat_start"],
    (_input, holder) => {
      const missing =
        holder.maxHealth === 0 ? 0 : Math.floor(((holder.maxHealth - holder.currentHealth) * 10) / holder.maxHealth);
      return [stat(holder.instanceId, "maxHealth", 340), stat(holder.instanceId, "attackSpeedPercent", 28 + missing * 5)];
    },
  ),
  "cinderwell.item.cinderforged_latchheart": startOr(
    "cinderwell.item.cinderforged_latchheart",
    (holder) => [
      stat(holder.instanceId, "maxHealth", 340),
      stat(holder.instanceId, "critChancePercent", 22),
      stat(holder.instanceId, "dodgeChancePercent", 16),
    ],
    (holder, input) =>
      input.trigger === "attack" && input.lastCrit ? [{ kind: "heal", targetId: holder.instanceId, amount: 38 }] : null,
  ),
  "cinderwell.item.cinderforged_wellheart": startOr(
    "cinderwell.item.cinderforged_wellheart",
    (holder) => [
      stat(holder.instanceId, "maxHealth", 340),
      stat(holder.instanceId, "startingMana", 30),
      stat(holder.instanceId, "manaPerAttack", 12),
    ],
    (holder, input) => {
      if (input.trigger === "attack") {
        return [{ kind: "grant_mana", targetId: holder.instanceId, amount: 12 }];
      }
      if (input.trigger === "heal") {
        return [{ kind: "grant_mana", targetId: holder.instanceId, amount: 16 }];
      }
      return null;
    },
  ),
  "cinderwell.item.cinderforged_scaleheart": startOr(
    "cinderwell.item.cinderforged_scaleheart",
    (holder) => [
      stat(holder.instanceId, "maxHealth", 560),
      { kind: "damage_reduction", targetId: holder.instanceId, amount: 18, hits: 4 },
    ],
    (holder, input) => (input.trigger === "hit_taken" ? [{ kind: "heal", targetId: holder.instanceId, amount: 22 }] : null),
  ),
  "cinderwell.item.cinderforged_cadencehex": startOr(
    "cinderwell.item.cinderforged_cadencehex",
    (holder) => [stat(holder.instanceId, "abilityPower", 34), stat(holder.instanceId, "attackSpeedPercent", 28)],
    (holder, input) =>
      input.trigger === "attack"
        ? [{ kind: "grant_mana", targetId: holder.instanceId, amount: 10 }, stat(holder.instanceId, "abilityPower", 4)]
        : null,
  ),
};

export const expansionArtifactHandlers: Readonly<Record<string, ItemHandler>> = {
  "cinderwell.item.brine_idol": onlyTriggers("cinderwell.item.brine_idol", ["equip", "combat_start"], (_input, holder) => [
    stat(holder.instanceId, "magicResist", 26),
    { kind: "shield", targetId: holder.instanceId, amount: 150, durationTicks: 40 },
  ]),
  "cinderwell.item.root_lantern": onlyTriggers("cinderwell.item.root_lantern", ["equip", "combat_start"], (input, holder) => {
    const effects: ItemEffect[] = [stat(holder.instanceId, "maxHealth", 70)];
    if (input.trigger === "combat_start") {
      effects.push({ kind: "heal", targetId: lowestHealthAlly(input, holder).instanceId, amount: 90 });
    }
    return effects;
  }),
  "cinderwell.item.gale_pennant": startOr(
    "cinderwell.item.gale_pennant",
    (holder) => [stat(holder.instanceId, "attackSpeedPercent", 20)],
    (_holder, input) => {
      if (input.trigger !== "attack" || input.attackIndex !== 1) {
        return null;
      }
      const target = nearestEnemy(input, requireHolder(input));
      return target === undefined ? [] : [{ kind: "damage", targetId: target.instanceId, amount: 45, damageType: "physical" }];
    },
  ),
  "cinderwell.item.court_seal": onlyTriggers("cinderwell.item.court_seal", ["combat_start"], (input, holder) => {
    const target = nearestEnemy(input, holder);
    if (target === undefined) {
      return [];
    }
    return [{ kind: "execute_threshold", targetId: target.instanceId, healthPercent: 18 }];
  }),
  "cinderwell.item.sun_lens": startOr(
    "cinderwell.item.sun_lens",
    (holder) => [stat(holder.instanceId, "abilityPower", 12)],
    (_holder, input) => {
      if (input.trigger !== "attack") {
        return null;
      }
      const holder = requireHolder(input);
      const target = nearestEnemy(input, holder);
      if (target === undefined) {
        return [];
      }
      const isolated = livingEnemies(input, holder).every(
        (enemy) => enemy.instanceId === target.instanceId || hexDistance(target, enemy) > 1,
      );
      return isolated ? [{ kind: "damage", targetId: target.instanceId, amount: 50, damageType: "magic" }] : [];
    },
  ),
  "cinderwell.item.rime_chalice": startOr(
    "cinderwell.item.rime_chalice",
    (holder) => [stat(holder.instanceId, "armor", 16)],
    (_holder, input) => {
      if (input.trigger !== "hit_taken") {
        return null;
      }
      const attacker = nearestEnemy(input, requireHolder(input));
      return attacker === undefined ? [] : [stat(attacker.instanceId, "attackSpeedPercent", -8, 20)];
    },
  ),
  "cinderwell.item.night_bell": startOr(
    "cinderwell.item.night_bell",
    (holder) => [stat(holder.instanceId, "maxHealth", 90)],
    (_holder, input) => {
      if (input.trigger !== "kill") {
        return null;
      }
      const holder = requireHolder(input);
      return livingAllies(input, holder).map((ally) => stat(ally.instanceId, "attackSpeedPercent", 8, 25));
    },
  ),
  "cinderwell.item.twin_wick": startOr(
    "cinderwell.item.twin_wick",
    (holder) => [stat(holder.instanceId, "attackDamage", 16)],
    (_holder, input) => {
      if (input.trigger !== "attack" || input.attackIndex <= 0 || input.attackIndex % 5 !== 0) {
        return null;
      }
      const target = nearestEnemy(input, requireHolder(input));
      return target === undefined ? [] : [{ kind: "damage", targetId: target.instanceId, amount: 60, damageType: "true" }];
    },
  ),
  "cinderwell.item.glass_anchor": onlyTriggers("cinderwell.item.glass_anchor", ["equip", "combat_start"], (_input, holder) => {
    const effects: ItemEffect[] = [stat(holder.instanceId, "armor", 40)];
    return effects;
  }),
  "cinderwell.item.sap_urn": startOr(
    "cinderwell.item.sap_urn",
    (holder) => [stat(holder.instanceId, "maxHealth", 110)],
    (holder, input) =>
      input.trigger === "tick" && input.tick > 0 && input.tick % 25 === 0
        ? [{ kind: "heal", targetId: holder.instanceId, amount: 22 }]
        : null,
  ),
  "cinderwell.item.loom_spindle": startOr(
    "cinderwell.item.loom_spindle",
    (holder) => [stat(holder.instanceId, "abilityPower", 18)],
    (holder, input) =>
      input.trigger === "cast" && input.stacks < 8
        ? [stat(holder.instanceId, "abilityPower", 4), { kind: "add_stack", stackId: "loom_spindle", delta: 1, max: 8 }]
        : null,
  ),
  "cinderwell.item.ash_banner": onlyTriggers("cinderwell.item.ash_banner", ["equip", "combat_start"], (input, holder) => {
    const effects: ItemEffect[] = [stat(holder.instanceId, "magicResist", 14)];
    if (input.trigger === "combat_start") {
      for (const ally of livingAllies(input, holder)) {
        if (hexDistance(holder, ally) <= 2) {
          effects.push(stat(ally.instanceId, "magicResist", 12));
        }
      }
    }
    return effects;
  }),
  "cinderwell.item.cinder_gauntlet": startOr(
    "cinderwell.item.cinder_gauntlet",
    (holder) => [stat(holder.instanceId, "critChancePercent", 20)],
    (holder, input) =>
      input.trigger === "attack" && input.lastCrit
        ? [{ kind: "grant_mana", targetId: holder.instanceId, amount: 12 }]
        : null,
  ),
  "cinderwell.item.well_coin": startOr(
    "cinderwell.item.well_coin",
    (holder) => [stat(holder.instanceId, "startingMana", 25)],
    (holder, input) =>
      input.trigger === "tick" && input.tick > 0 && input.tick % 18 === 0
        ? [{ kind: "grant_mana", targetId: holder.instanceId, amount: 10 }]
        : null,
  ),
  "cinderwell.item.scale_brooch": onlyTriggers("cinderwell.item.scale_brooch", ["equip", "combat_start"], (_input, holder) => [
    stat(holder.instanceId, "maxHealth", 130),
    { kind: "damage_reduction", targetId: holder.instanceId, amount: 16, hits: 5 },
  ]),
  "cinderwell.item.hex_nail": startOr(
    "cinderwell.item.hex_nail",
    (holder) => [stat(holder.instanceId, "abilityPower", 14)],
    (_holder, input) => {
      if (input.trigger !== "attack") {
        return null;
      }
      const target = nearestEnemy(input, requireHolder(input));
      return target === undefined
        ? []
        : [{ kind: "shred", targetId: target.instanceId, stat: "magicResist", amount: 9, durationTicks: 35 }];
    },
  ),
  "cinderwell.item.bark_totem": onlyTriggers("cinderwell.item.bark_totem", ["equip", "combat_start"], (_input, holder) => [
    { kind: "shield", targetId: holder.instanceId, amount: 210, durationTicks: 9999 },
  ]),
  "cinderwell.item.spark_die": startOr(
    "cinderwell.item.spark_die",
    (holder) => [stat(holder.instanceId, "dodgeChancePercent", 12)],
    (holder, input) => (input.trigger === "dodge" ? [stat(holder.instanceId, "attackDamage", 20, 15)] : null),
  ),
  "cinderwell.item.ledger_quill": startOr(
    "cinderwell.item.ledger_quill",
    (holder) => [stat(holder.instanceId, "startingMana", 18)],
    (_holder, input) => {
      if (input.trigger !== "cast" || input.stacks > 0) {
        return null;
      }
      const target = nearestEnemy(input, requireHolder(input));
      if (target === undefined) {
        return [];
      }
      return [
        { kind: "damage", targetId: target.instanceId, amount: 70, damageType: "magic" },
        { kind: "add_stack", stackId: "ledger_quill", delta: 1, max: 1 },
      ];
    },
  ),
  "cinderwell.item.dune_horn": onlyTriggers("cinderwell.item.dune_horn", ["equip", "combat_start"], (input, holder) => {
    const effects: ItemEffect[] = [stat(holder.instanceId, "attackSpeedPercent", 10)];
    if (input.trigger === "combat_start") {
      const target = farthestEnemy(input, holder);
      if (target !== undefined) {
        effects.push({ kind: "damage", targetId: target.instanceId, amount: 55, damageType: "magic" });
      }
    }
    return effects;
  }),
  "cinderwell.item.frost_anvil": startOr(
    "cinderwell.item.frost_anvil",
    (holder) => [stat(holder.instanceId, "armor", 24)],
    (_holder, input) => {
      if (input.trigger !== "hit_taken") {
        return null;
      }
      if (input.stacks + 1 < 3) {
        return [{ kind: "add_stack", stackId: "frost_anvil", delta: 1, max: 3 }];
      }
      const target = nearestEnemy(input, requireHolder(input));
      return target === undefined
        ? [{ kind: "add_stack", stackId: "frost_anvil", delta: 1, max: 3 }]
        : [
            { kind: "add_stack", stackId: "frost_anvil", delta: 1, max: 3 },
            { kind: "stun", targetId: target.instanceId, durationTicks: 10 },
          ];
    },
  ),
  "cinderwell.item.orchard_vial": startOr(
    "cinderwell.item.orchard_vial",
    (holder) => [{ kind: "omnivamp_percent", targetId: holder.instanceId, percent: 15 }],
    (holder, input) => (input.trigger === "kill" ? [{ kind: "heal", targetId: holder.instanceId, amount: 40 }] : null),
  ),
  "cinderwell.item.prism_shard": startOr(
    "cinderwell.item.prism_shard",
    (holder) => [stat(holder.instanceId, "attackDamage", 12), stat(holder.instanceId, "abilityPower", 12)],
    (_holder, input) => {
      if (input.trigger !== "attack") {
        return null;
      }
      const target = nearestEnemy(input, requireHolder(input));
      return target === undefined ? [] : [{ kind: "damage", targetId: target.instanceId, amount: 12, damageType: "magic" }];
    },
  ),
  "cinderwell.item.hearth_key": onlyTriggers("cinderwell.item.hearth_key", ["equip", "combat_start"], (_input, holder) => [
    { kind: "extra_item_slot", targetId: holder.instanceId, slots: 1 },
    stat(holder.instanceId, "maxHealth", 90),
  ]),
};

function roll<T>(items: readonly T[], input: { tick: number; attackIndex: number }): T | undefined {
  if (items.length === 0) {
    return undefined;
  }
  return items[Math.abs(input.tick + input.attackIndex) % items.length];
}

const allRadiants = [...CINDERWELL_RADIANTS, ...CINDERWELL_EXTRA_RADIANTS];
const allArtifacts = [...CINDERWELL_ARTIFACTS, ...CINDERWELL_EXTRA_ARTIFACTS];

export const expansionConsumableHandlers: Readonly<Record<string, ItemHandler>> = {
  "cinderwell.item.hearth_ingot": onlyTriggers("cinderwell.item.hearth_ingot", ["planning_use"], () => [
    { kind: "grant_gold", amount: 5 },
  ]),
  "cinderwell.item.kiln_ingot": onlyTriggers("cinderwell.item.kiln_ingot", ["planning_use"], () => [
    { kind: "grant_gold", amount: 8 },
  ]),
  "cinderwell.item.cinder_cache": onlyTriggers("cinderwell.item.cinder_cache", ["planning_use"], () => [
    { kind: "grant_gold", amount: 12 },
  ]),
  "cinderwell.item.lesser_champion_duplicator": onlyTriggers(
    "cinderwell.item.lesser_champion_duplicator",
    ["planning_use"],
    () => [{ kind: "duplicate_champion", maxCost: 1 }],
  ),
  "cinderwell.item.greater_champion_duplicator": onlyTriggers(
    "cinderwell.item.greater_champion_duplicator",
    ["planning_use"],
    () => [{ kind: "duplicate_champion", maxCost: 4 }],
  ),
  "cinderwell.item.emblem_reforge": onlyTriggers("cinderwell.item.emblem_reforge", ["planning_use"], (input) => {
    const targetId = input.targetItemIds[0];
    const index = CINDERWELL_EMBLEMS.findIndex((entry) => entry.id === targetId);
    const next = CINDERWELL_EMBLEMS[(Math.max(index, 0) + 1) % CINDERWELL_EMBLEMS.length];
    if (index < 0 || next === undefined) {
      return [];
    }
    return [{ kind: "reforge_item", itemId: next.id }];
  }),
  "cinderwell.item.component_chest": onlyTriggers("cinderwell.item.component_chest", ["planning_use"], (input) => {
    const chosen = roll(CINDERWELL_COMPONENTS, input);
    return chosen === undefined ? [] : [{ kind: "duplicate_component", componentId: chosen.id }];
  }),
  "cinderwell.item.radiant_chest": onlyTriggers("cinderwell.item.radiant_chest", ["planning_use"], (input) => {
    const chosen = roll(allRadiants, input);
    return chosen === undefined ? [] : [{ kind: "grant_random_completed", itemId: chosen.id }];
  }),
  "cinderwell.item.artifact_chest": onlyTriggers("cinderwell.item.artifact_chest", ["planning_use"], (input) => {
    const chosen = roll(allArtifacts, input);
    return chosen === undefined ? [] : [{ kind: "grant_random_completed", itemId: chosen.id }];
  }),
  "cinderwell.item.emblem_chest": onlyTriggers("cinderwell.item.emblem_chest", ["planning_use"], (input) => {
    const chosen = roll(CINDERWELL_EMBLEMS, input);
    return chosen === undefined ? [] : [{ kind: "grant_random_completed", itemId: chosen.id }];
  }),
  "cinderwell.item.single_shears": onlyTriggers("cinderwell.item.single_shears", ["planning_use"], (_input, holder) => [
    { kind: "remove_items", targetId: holder.instanceId },
    { kind: "add_stack", stackId: "single_shears", delta: 1, max: 1 },
  ]),
  "cinderwell.item.salvage_oil": onlyTriggers("cinderwell.item.salvage_oil", ["planning_use"], (input) => {
    const targetId = input.targetItemIds[0];
    const completed = CINDERWELL_COMPLETED_ITEMS.find((entry) => entry.id === targetId);
    if (completed?.recipe === null || completed === undefined) {
      return [];
    }
    return [
      { kind: "duplicate_component", componentId: completed.recipe[0] },
      { kind: "duplicate_component", componentId: completed.recipe[1] },
    ];
  }),
  "cinderwell.item.master_kiln": onlyTriggers("cinderwell.item.master_kiln", ["planning_use"], (input) => {
    const targetId = input.targetItemIds[0];
    if (targetId === undefined) {
      return [];
    }
    const radiantId = `cinderwell-cinderforged-${targetId.replace("cinderwell-", "")}`;
    const radiant = allRadiants.find((entry) => entry.id === radiantId);
    if (radiant === undefined) {
      return [];
    }
    return [{ kind: "reforge_item", itemId: radiant.id }];
  }),
  "cinderwell.item.traitloom_gift": onlyTriggers("cinderwell.item.traitloom_gift", ["planning_use"], () => [
    { kind: "duplicate_component", componentId: "cinderwell-traitloom" },
  ]),
  "cinderwell.item.loaded_cinder": onlyTriggers("cinderwell.item.loaded_cinder", ["planning_use"], (input) => [
    { kind: "grant_gold", amount: 2 + (Math.abs(input.tick) % 4) },
  ]),
  "cinderwell.item.bench_magnet": onlyTriggers("cinderwell.item.bench_magnet", ["planning_use"], (input, holder) => {
    const itemId = input.targetItemIds[0];
    if (itemId === undefined) {
      return [];
    }
    return [
      { kind: "reforge_item", itemId },
      { kind: "add_stack", stackId: holder.instanceId, delta: 1, max: 1 },
    ];
  }),
  "cinderwell.item.dummy_recall": onlyTriggers("cinderwell.item.dummy_recall", ["planning_use"], () => [
    { kind: "place_training_dummy", health: 0 },
  ]),
  "cinderwell.item.star_anvil": onlyTriggers("cinderwell.item.star_anvil", ["planning_use"], () => [
    { kind: "duplicate_champion", maxCost: 2 },
  ]),
};
