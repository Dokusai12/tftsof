import {
  livingAllies,
  livingEnemies,
  nearestEnemy,
  onlyTriggers,
  requireHolder,
  resolution,
  stat,
} from "./runtime.js";
import type { ItemEffect, ItemHandler, ItemUnitView } from "./types.js";

function holderOf(input: Parameters<ItemHandler>[0]): ItemUnitView {
  return requireHolder(input);
}

function targetOf(input: Parameters<ItemHandler>[0], holder: ItemUnitView): ItemUnitView | undefined {
  return nearestEnemy(input, holder);
}

export const completedHandlers: Readonly<Record<string, ItemHandler>> = {
  "cinderwell.item.twinkiln": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.twinkiln", [stat(holder.instanceId, "attackDamage", 36)]);
    }
    if (input.trigger === "attack" && input.attackIndex > 0 && input.attackIndex % 4 === 0) {
      const target = targetOf(input, holder);
      if (target === undefined) {
        return resolution("cinderwell.item.twinkiln", []);
      }
      return resolution("cinderwell.item.twinkiln", [
        { kind: "damage", targetId: target.instanceId, amount: 40, damageType: "true" },
      ]);
    }
    return resolution("cinderwell.item.twinkiln", []);
  },

  "cinderwell.item.twinbark": onlyTriggers("cinderwell.item.twinbark", ["equip", "combat_start"], (_input, holder) => [
    stat(holder.instanceId, "armor", 44),
    { kind: "shield", targetId: holder.instanceId, amount: 180, durationTicks: 80 },
  ]),

  "cinderwell.item.twinglass": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.twinglass", [stat(holder.instanceId, "magicResist", 44)]);
    }
    if (input.trigger === "tick" && input.tick > 0 && input.tick % 40 === 0) {
      return resolution("cinderwell.item.twinglass", [
        { kind: "shield", targetId: holder.instanceId, amount: 90, durationTicks: 30 },
      ]);
    }
    return resolution("cinderwell.item.twinglass", []);
  },

  "cinderwell.item.twinhearth": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.twinhearth", [stat(holder.instanceId, "maxHealth", 440)]);
    }
    if (input.trigger === "tick" && input.tick > 0 && input.tick % 10 === 0 && holder.currentHealth * 5 < holder.maxHealth * 2) {
      return resolution("cinderwell.item.twinhearth", [{ kind: "heal", targetId: holder.instanceId, amount: 18 }]);
    }
    return resolution("cinderwell.item.twinhearth", []);
  },

  "cinderwell.item.twinember": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.twinember", [stat(holder.instanceId, "abilityPower", 44)]);
    }
    if (input.trigger === "cast" && input.stacks === 0) {
      return resolution("cinderwell.item.twinember", [
        stat(holder.instanceId, "abilityPower", 20),
        { kind: "add_stack", stackId: "twinember", delta: 1, max: 1 },
      ]);
    }
    return resolution("cinderwell.item.twinember", []);
  },

  "cinderwell.item.twincadence": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.twincadence", [stat(holder.instanceId, "attackSpeedPercent", 36)]);
    }
    if (input.trigger === "attack") {
      const next = Math.min(8, input.stacks + 1);
      return resolution("cinderwell.item.twincadence", [
        { kind: "add_stack", stackId: "twincadence", delta: 1, max: 8 },
        stat(holder.instanceId, "attackSpeedPercent", next * 4, 9999),
      ]);
    }
    return resolution("cinderwell.item.twincadence", []);
  },

  "cinderwell.item.twinlatch": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.twinlatch", [
        stat(holder.instanceId, "critChancePercent", 30),
        stat(holder.instanceId, "dodgeChancePercent", 24),
      ]);
    }
    if (input.trigger === "attack" && input.lastCrit) {
      return resolution("cinderwell.item.twinlatch", [
        { kind: "shield", targetId: holder.instanceId, amount: 70, durationTicks: 25 },
      ]);
    }
    return resolution("cinderwell.item.twinlatch", []);
  },

  "cinderwell.item.twinwell": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.twinwell", [
        stat(holder.instanceId, "startingMana", 40),
        stat(holder.instanceId, "manaPerAttack", 16),
      ]);
    }
    if (input.trigger === "attack") {
      return resolution("cinderwell.item.twinwell", [{ kind: "grant_mana", targetId: holder.instanceId, amount: 16 }]);
    }
    if (input.trigger === "hit_taken") {
      return resolution("cinderwell.item.twinwell", [{ kind: "grant_mana", targetId: holder.instanceId, amount: 6 }]);
    }
    return resolution("cinderwell.item.twinwell", []);
  },

  "cinderwell.item.twinscale": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.twinscale", [stat(holder.instanceId, "maxHealth", 320)]);
    }
    if (input.trigger === "hit_taken") {
      return resolution("cinderwell.item.twinscale", [
        { kind: "damage_reduction", targetId: holder.instanceId, amount: 28, hits: 1 },
      ]);
    }
    return resolution("cinderwell.item.twinscale", []);
  },

  "cinderwell.item.rivetcleaver": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.rivetcleaver", [
        stat(holder.instanceId, "attackDamage", 18),
        stat(holder.instanceId, "armor", 22),
      ]);
    }
    if (input.trigger === "attack") {
      const target = targetOf(input, holder);
      if (target === undefined) {
        return resolution("cinderwell.item.rivetcleaver", []);
      }
      return resolution("cinderwell.item.rivetcleaver", [
        { kind: "shred", targetId: target.instanceId, stat: "armor", amount: 8, durationTicks: 40 },
      ]);
    }
    return resolution("cinderwell.item.rivetcleaver", []);
  },

  "cinderwell.item.glassbrand": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.glassbrand", [
        stat(holder.instanceId, "attackDamage", 18),
        stat(holder.instanceId, "magicResist", 22),
      ]);
    }
    if (input.trigger === "attack") {
      const target = targetOf(input, holder);
      if (target === undefined) {
        return resolution("cinderwell.item.glassbrand", []);
      }
      return resolution("cinderwell.item.glassbrand", [
        { kind: "damage", targetId: target.instanceId, amount: 22, damageType: "magic" },
      ]);
    }
    return resolution("cinderwell.item.glassbrand", []);
  },

  "cinderwell.item.bloodkiln": onlyTriggers("cinderwell.item.bloodkiln", ["equip", "combat_start"], (_input, holder) => [
    stat(holder.instanceId, "attackDamage", 18),
    stat(holder.instanceId, "maxHealth", 220),
    { kind: "omnivamp_percent", targetId: holder.instanceId, percent: 18 },
  ]),

  "cinderwell.item.hexedge": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.hexedge", [
        stat(holder.instanceId, "attackDamage", 18),
        stat(holder.instanceId, "abilityPower", 22),
      ]);
    }
    if (input.trigger === "attack" && input.stacks < 10) {
      return resolution("cinderwell.item.hexedge", [
        { kind: "add_stack", stackId: "hexedge", delta: 1, max: 10 },
        stat(holder.instanceId, "abilityPower", 3),
      ]);
    }
    return resolution("cinderwell.item.hexedge", []);
  },

  "cinderwell.item.kilnbow": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.kilnbow", [
        stat(holder.instanceId, "attackDamage", 18),
        stat(holder.instanceId, "attackSpeedPercent", 18),
      ]);
    }
    if (input.trigger === "attack" && input.attackIndex > 0 && input.attackIndex % 3 === 0) {
      const extras = livingEnemies(input, holder).filter((enemy) => enemy.instanceId !== nearestEnemy(input, holder)?.instanceId);
      const second = extras[0];
      if (second === undefined) {
        return resolution("cinderwell.item.kilnbow", []);
      }
      return resolution("cinderwell.item.kilnbow", [{ kind: "cleave", targetId: second.instanceId, amount: 35 }]);
    }
    return resolution("cinderwell.item.kilnbow", []);
  },

  "cinderwell.item.critkiln": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.critkiln", [
        stat(holder.instanceId, "attackDamage", 18),
        stat(holder.instanceId, "critChancePercent", 15),
        stat(holder.instanceId, "dodgeChancePercent", 12),
      ]);
    }
    if (input.trigger === "attack" && input.lastCrit) {
      const target = targetOf(input, holder);
      if (target === undefined) {
        return resolution("cinderwell.item.critkiln", []);
      }
      return resolution("cinderwell.item.critkiln", [
        { kind: "damage", targetId: target.instanceId, amount: 55, damageType: "true" },
      ]);
    }
    return resolution("cinderwell.item.critkiln", []);
  },

  "cinderwell.item.manakiln": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.manakiln", [
        stat(holder.instanceId, "attackDamage", 18),
        stat(holder.instanceId, "startingMana", 20),
        stat(holder.instanceId, "manaPerAttack", 8),
      ]);
    }
    if (input.trigger === "attack" && input.stacks > 0) {
      return resolution("cinderwell.item.manakiln", [
        { kind: "grant_mana", targetId: holder.instanceId, amount: 8 },
        stat(holder.instanceId, "attackDamage", 25, 1),
        { kind: "add_stack", stackId: "manakiln", delta: -1, max: 1 },
      ]);
    }
    if (input.trigger === "attack") {
      return resolution("cinderwell.item.manakiln", [{ kind: "grant_mana", targetId: holder.instanceId, amount: 8 }]);
    }
    if (input.trigger === "cast") {
      return resolution("cinderwell.item.manakiln", [{ kind: "add_stack", stackId: "manakiln", delta: 1, max: 1 }]);
    }
    return resolution("cinderwell.item.manakiln", []);
  },

  "cinderwell.item.bracedge": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.bracedge", [
        stat(holder.instanceId, "attackDamage", 18),
        stat(holder.instanceId, "maxHealth", 160),
        { kind: "damage_reduction", targetId: holder.instanceId, amount: 12, hits: 3 },
      ]);
    }
    if (input.trigger === "hit_taken") {
      return resolution("cinderwell.item.bracedge", [{ kind: "add_stack", stackId: "bracedge", delta: 1, max: 1 }]);
    }
    if (input.trigger === "attack" && input.stacks > 0) {
      const target = targetOf(input, holder);
      if (target === undefined) {
        return resolution("cinderwell.item.bracedge", []);
      }
      return resolution("cinderwell.item.bracedge", [
        { kind: "damage", targetId: target.instanceId, amount: 30, damageType: "physical" },
        { kind: "add_stack", stackId: "bracedge", delta: -1, max: 1 },
      ]);
    }
    return resolution("cinderwell.item.bracedge", []);
  },

  "cinderwell.item.twinward": onlyTriggers("cinderwell.item.twinward", ["equip", "combat_start"], (input, holder) => {
    const effects: ItemEffect[] = [
      stat(holder.instanceId, "armor", 22),
      stat(holder.instanceId, "magicResist", 22),
    ];
    if (input.trigger === "combat_start") {
      for (const ally of livingAllies(input, holder)) {
        const dq = ally.hexQ - holder.hexQ;
        const dr = ally.hexR - holder.hexR;
        const distance = (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
        if (distance === 1) {
          effects.push(stat(ally.instanceId, "armor", 12), stat(ally.instanceId, "magicResist", 12));
        }
      }
    }
    return effects;
  }),

  "cinderwell.item.barkheart": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.barkheart", [
        stat(holder.instanceId, "armor", 22),
        stat(holder.instanceId, "maxHealth", 220),
      ]);
    }
    if (input.trigger === "hit_taken" && input.stacks === 0 && holder.currentHealth * 2 < holder.maxHealth) {
      return resolution("cinderwell.item.barkheart", [
        { kind: "shield", targetId: holder.instanceId, amount: 200, durationTicks: 50 },
        { kind: "add_stack", stackId: "barkheart", delta: 1, max: 1 },
      ]);
    }
    return resolution("cinderwell.item.barkheart", []);
  },

  "cinderwell.item.platehex": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.platehex", [
        stat(holder.instanceId, "armor", 22),
        stat(holder.instanceId, "abilityPower", 22),
      ]);
    }
    if (input.trigger === "hit_taken" && input.lastDamageType === "magic" && input.stacks < 5) {
      return resolution("cinderwell.item.platehex", [
        stat(holder.instanceId, "abilityPower", 8),
        { kind: "add_stack", stackId: "platehex", delta: 1, max: 5 },
      ]);
    }
    return resolution("cinderwell.item.platehex", []);
  },

  "cinderwell.item.cadenceplate": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.cadenceplate", [
        stat(holder.instanceId, "armor", 22),
        stat(holder.instanceId, "attackSpeedPercent", 18),
      ]);
    }
    if (input.trigger === "attack" && input.stacks > 0) {
      return resolution("cinderwell.item.cadenceplate", [stat(holder.instanceId, "attackSpeedPercent", 6, 20)]);
    }
    return resolution("cinderwell.item.cadenceplate", []);
  },

  "cinderwell.item.latchplate": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.latchplate", [
        stat(holder.instanceId, "armor", 22),
        stat(holder.instanceId, "critChancePercent", 15),
        stat(holder.instanceId, "dodgeChancePercent", 12),
      ]);
    }
    if (input.trigger === "dodge") {
      return resolution("cinderwell.item.latchplate", [stat(holder.instanceId, "armor", 10, 30)]);
    }
    return resolution("cinderwell.item.latchplate", []);
  },

  "cinderwell.item.wellplate": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.wellplate", [
        stat(holder.instanceId, "armor", 22),
        stat(holder.instanceId, "startingMana", 20),
        stat(holder.instanceId, "manaPerAttack", 8),
      ]);
    }
    if (input.trigger === "attack") {
      return resolution("cinderwell.item.wellplate", [{ kind: "grant_mana", targetId: holder.instanceId, amount: 8 }]);
    }
    if (input.trigger === "hit_taken" && input.lastDamageType === "physical") {
      return resolution("cinderwell.item.wellplate", [{ kind: "grant_mana", targetId: holder.instanceId, amount: 10 }]);
    }
    return resolution("cinderwell.item.wellplate", []);
  },

  "cinderwell.item.scaleplate": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.scaleplate", [
        stat(holder.instanceId, "armor", 22),
        stat(holder.instanceId, "maxHealth", 160),
        { kind: "damage_reduction", targetId: holder.instanceId, amount: 12, hits: 3 },
      ]);
    }
    if (input.trigger === "hit_taken" && input.stacks < 4) {
      return resolution("cinderwell.item.scaleplate", [
        stat(holder.instanceId, "armor", 6),
        { kind: "add_stack", stackId: "scaleplate", delta: 1, max: 4 },
      ]);
    }
    return resolution("cinderwell.item.scaleplate", []);
  },

  "cinderwell.item.glassheart": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.glassheart", [
        stat(holder.instanceId, "magicResist", 22),
        stat(holder.instanceId, "maxHealth", 220),
      ]);
    }
    if (input.trigger === "hit_taken" && input.lastDamageType === "magic") {
      return resolution("cinderwell.item.glassheart", [{ kind: "heal", targetId: holder.instanceId, amount: 16 }]);
    }
    return resolution("cinderwell.item.glassheart", []);
  },

  "cinderwell.item.hexward": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.hexward", [
        stat(holder.instanceId, "magicResist", 22),
        stat(holder.instanceId, "abilityPower", 22),
      ]);
    }
    if (input.trigger === "hit_taken" && input.lastDamageType === "magic" && input.stacks === 0) {
      return resolution("cinderwell.item.hexward", [
        { kind: "damage_reduction", targetId: holder.instanceId, amount: 80, hits: 1 },
        { kind: "add_stack", stackId: "hexward", delta: 1, max: 1 },
      ]);
    }
    return resolution("cinderwell.item.hexward", []);
  },

  "cinderwell.item.cadenceward": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.cadenceward", [
        stat(holder.instanceId, "magicResist", 22),
        stat(holder.instanceId, "attackSpeedPercent", 18),
      ]);
    }
    if (input.trigger === "hit_taken" && input.lastDamageType === "magic") {
      return resolution("cinderwell.item.cadenceward", [stat(holder.instanceId, "attackSpeedPercent", 12, 25)]);
    }
    return resolution("cinderwell.item.cadenceward", []);
  },

  "cinderwell.item.latchward": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.latchward", [
        stat(holder.instanceId, "magicResist", 22),
        stat(holder.instanceId, "critChancePercent", 15),
        stat(holder.instanceId, "dodgeChancePercent", 12),
      ]);
    }
    if (input.trigger === "attack" && input.lastCrit) {
      const target = targetOf(input, holder);
      if (target === undefined) {
        return resolution("cinderwell.item.latchward", []);
      }
      return resolution("cinderwell.item.latchward", [
        { kind: "shred", targetId: target.instanceId, stat: "magicResist", amount: 10, durationTicks: 40 },
      ]);
    }
    return resolution("cinderwell.item.latchward", []);
  },

  "cinderwell.item.wellglass": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.wellglass", [
        stat(holder.instanceId, "magicResist", 22),
        stat(holder.instanceId, "startingMana", 20),
        stat(holder.instanceId, "manaPerAttack", 8),
      ]);
    }
    if (input.trigger === "attack") {
      return resolution("cinderwell.item.wellglass", [{ kind: "grant_mana", targetId: holder.instanceId, amount: 8 }]);
    }
    if (input.trigger === "hit_taken" && input.lastDamageType === "magic") {
      return resolution("cinderwell.item.wellglass", [{ kind: "grant_mana", targetId: holder.instanceId, amount: 12 }]);
    }
    return resolution("cinderwell.item.wellglass", []);
  },

  "cinderwell.item.scaleward": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.scaleward", [
        stat(holder.instanceId, "magicResist", 22),
        stat(holder.instanceId, "maxHealth", 160),
        { kind: "damage_reduction", targetId: holder.instanceId, amount: 12, hits: 3 },
      ]);
    }
    if (input.trigger === "hit_taken" && input.lastDamageType === "magic") {
      return resolution("cinderwell.item.scaleward", [
        { kind: "damage_reduction", targetId: holder.instanceId, amount: 10, hits: 1 },
      ]);
    }
    return resolution("cinderwell.item.scaleward", []);
  },

  "cinderwell.item.hearthhex": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.hearthhex", [
        stat(holder.instanceId, "maxHealth", 220),
        stat(holder.instanceId, "abilityPower", 22),
      ]);
    }
    if (input.trigger === "cast") {
      return resolution("cinderwell.item.hearthhex", [{ kind: "heal", targetId: holder.instanceId, amount: 28 }]);
    }
    return resolution("cinderwell.item.hearthhex", []);
  },

  "cinderwell.item.cadenceheart": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      const missing = holder.maxHealth === 0 ? 0 : Math.floor(((holder.maxHealth - holder.currentHealth) * 10) / holder.maxHealth);
      return resolution("cinderwell.item.cadenceheart", [
        stat(holder.instanceId, "maxHealth", 220),
        stat(holder.instanceId, "attackSpeedPercent", 18 + missing * 3),
      ]);
    }
    return resolution("cinderwell.item.cadenceheart", []);
  },

  "cinderwell.item.latchheart": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.latchheart", [
        stat(holder.instanceId, "maxHealth", 220),
        stat(holder.instanceId, "critChancePercent", 15),
        stat(holder.instanceId, "dodgeChancePercent", 12),
      ]);
    }
    if (input.trigger === "attack" && input.lastCrit) {
      return resolution("cinderwell.item.latchheart", [{ kind: "heal", targetId: holder.instanceId, amount: 24 }]);
    }
    return resolution("cinderwell.item.latchheart", []);
  },

  "cinderwell.item.wellheart": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.wellheart", [
        stat(holder.instanceId, "maxHealth", 220),
        stat(holder.instanceId, "startingMana", 20),
        stat(holder.instanceId, "manaPerAttack", 8),
      ]);
    }
    if (input.trigger === "attack") {
      return resolution("cinderwell.item.wellheart", [{ kind: "grant_mana", targetId: holder.instanceId, amount: 8 }]);
    }
    if (input.trigger === "heal") {
      return resolution("cinderwell.item.wellheart", [{ kind: "grant_mana", targetId: holder.instanceId, amount: 10 }]);
    }
    return resolution("cinderwell.item.wellheart", []);
  },

  "cinderwell.item.scaleheart": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.scaleheart", [
        stat(holder.instanceId, "maxHealth", 380),
        { kind: "damage_reduction", targetId: holder.instanceId, amount: 12, hits: 3 },
      ]);
    }
    if (input.trigger === "hit_taken") {
      return resolution("cinderwell.item.scaleheart", [{ kind: "heal", targetId: holder.instanceId, amount: 14 }]);
    }
    return resolution("cinderwell.item.scaleheart", []);
  },

  "cinderwell.item.cadencehex": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.cadencehex", [
        stat(holder.instanceId, "abilityPower", 22),
        stat(holder.instanceId, "attackSpeedPercent", 18),
      ]);
    }
    if (input.trigger === "attack") {
      return resolution("cinderwell.item.cadencehex", [
        { kind: "grant_mana", targetId: holder.instanceId, amount: 6 },
        stat(holder.instanceId, "abilityPower", 2),
      ]);
    }
    return resolution("cinderwell.item.cadencehex", []);
  },

  "cinderwell.item.latchhex": onlyTriggers("cinderwell.item.latchhex", ["equip", "combat_start"], (_input, holder) => [
    stat(holder.instanceId, "abilityPower", 22),
    stat(holder.instanceId, "critChancePercent", 15),
    stat(holder.instanceId, "dodgeChancePercent", 12),
    { kind: "ability_crit", targetId: holder.instanceId, enabled: true },
  ]),

  "cinderwell.item.wellhex": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.wellhex", [
        stat(holder.instanceId, "abilityPower", 22),
        stat(holder.instanceId, "startingMana", 35),
        stat(holder.instanceId, "manaPerAttack", 8),
      ]);
    }
    if (input.trigger === "attack") {
      return resolution("cinderwell.item.wellhex", [{ kind: "grant_mana", targetId: holder.instanceId, amount: 8 }]);
    }
    if (input.trigger === "tick" && input.tick > 0 && input.tick % 20 === 0) {
      return resolution("cinderwell.item.wellhex", [{ kind: "grant_mana", targetId: holder.instanceId, amount: 8 }]);
    }
    return resolution("cinderwell.item.wellhex", []);
  },

  "cinderwell.item.scalehex": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.scalehex", [
        stat(holder.instanceId, "abilityPower", 22),
        stat(holder.instanceId, "maxHealth", 160),
        { kind: "damage_reduction", targetId: holder.instanceId, amount: 12, hits: 3 },
      ]);
    }
    if (input.trigger === "cast" && input.stacks === 0) {
      return resolution("cinderwell.item.scalehex", [
        { kind: "shield", targetId: holder.instanceId, amount: 120, durationTicks: 40 },
        { kind: "add_stack", stackId: "scalehex", delta: 1, max: 1 },
      ]);
    }
    return resolution("cinderwell.item.scalehex", []);
  },

  "cinderwell.item.latchbow": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.latchbow", [
        stat(holder.instanceId, "attackSpeedPercent", 18),
        stat(holder.instanceId, "critChancePercent", 15),
        stat(holder.instanceId, "dodgeChancePercent", 12),
      ]);
    }
    if (input.trigger === "attack" && input.lastCrit) {
      return resolution("cinderwell.item.latchbow", [stat(holder.instanceId, "attackSpeedPercent", 8, 30)]);
    }
    return resolution("cinderwell.item.latchbow", []);
  },

  "cinderwell.item.wellbow": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.wellbow", [
        stat(holder.instanceId, "attackSpeedPercent", 18),
        stat(holder.instanceId, "startingMana", 20),
        stat(holder.instanceId, "manaPerAttack", 14),
      ]);
    }
    if (input.trigger === "attack") {
      return resolution("cinderwell.item.wellbow", [{ kind: "grant_mana", targetId: holder.instanceId, amount: 14 }]);
    }
    return resolution("cinderwell.item.wellbow", []);
  },

  "cinderwell.item.scalebow": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.scalebow", [
        stat(holder.instanceId, "attackSpeedPercent", 18),
        stat(holder.instanceId, "maxHealth", 160),
        { kind: "damage_reduction", targetId: holder.instanceId, amount: 12, hits: 3 },
      ]);
    }
    if (input.trigger === "hit_taken") {
      return resolution("cinderwell.item.scalebow", [stat(holder.instanceId, "attackSpeedPercent", 15, 20)]);
    }
    return resolution("cinderwell.item.scalebow", []);
  },

  "cinderwell.item.latchwell": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.latchwell", [
        stat(holder.instanceId, "critChancePercent", 15),
        stat(holder.instanceId, "dodgeChancePercent", 12),
        stat(holder.instanceId, "startingMana", 20),
        stat(holder.instanceId, "manaPerAttack", 8),
      ]);
    }
    if (input.trigger === "attack" && input.lastCrit) {
      return resolution("cinderwell.item.latchwell", [
        { kind: "grant_mana", targetId: holder.instanceId, amount: 8 + 18 },
      ]);
    }
    if (input.trigger === "attack") {
      return resolution("cinderwell.item.latchwell", [{ kind: "grant_mana", targetId: holder.instanceId, amount: 8 }]);
    }
    return resolution("cinderwell.item.latchwell", []);
  },

  "cinderwell.item.latchscale": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.latchscale", [
        stat(holder.instanceId, "critChancePercent", 15),
        stat(holder.instanceId, "dodgeChancePercent", 12),
        stat(holder.instanceId, "maxHealth", 160),
        { kind: "damage_reduction", targetId: holder.instanceId, amount: 12, hits: 3 },
      ]);
    }
    if (input.trigger === "hit_taken") {
      return resolution("cinderwell.item.latchscale", [{ kind: "add_stack", stackId: "latchscale", delta: 1, max: 1 }]);
    }
    if (input.trigger === "attack" && input.stacks > 0) {
      return resolution("cinderwell.item.latchscale", [
        { kind: "guaranteed_crit", targetId: holder.instanceId },
        { kind: "add_stack", stackId: "latchscale", delta: -1, max: 1 },
      ]);
    }
    return resolution("cinderwell.item.latchscale", []);
  },

  "cinderwell.item.wellscale": (input) => {
    const holder = holderOf(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.wellscale", [
        stat(holder.instanceId, "startingMana", 20),
        stat(holder.instanceId, "manaPerAttack", 8),
        stat(holder.instanceId, "maxHealth", 160),
        { kind: "damage_reduction", targetId: holder.instanceId, amount: 12, hits: 3 },
      ]);
    }
    if (input.trigger === "attack") {
      return resolution("cinderwell.item.wellscale", [{ kind: "grant_mana", targetId: holder.instanceId, amount: 8 }]);
    }
    if (input.trigger === "hit_taken") {
      return resolution("cinderwell.item.wellscale", [{ kind: "grant_mana", targetId: holder.instanceId, amount: 16 }]);
    }
    return resolution("cinderwell.item.wellscale", []);
  },
};
