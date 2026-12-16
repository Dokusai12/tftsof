import { CINDERWELL_COMPLETED_ITEMS } from "./completed.js";
import { CINDERWELL_COMPONENTS } from "./components.js";
import { hexDistance, livingAllies, livingEnemies, nearestEnemy, onlyTriggers, requireHolder, resolution, stat } from "./runtime.js";
import type { ItemHandler } from "./types.js";

function emblemHandler(
  handlerId: string,
  traitId: string,
  extra: (holderId: string) => ReturnType<typeof stat> | readonly ReturnType<typeof stat>[] | readonly object[],
): ItemHandler {
  return onlyTriggers(handlerId, ["equip", "combat_start"], (_input, holder) => {
    const extras = extra(holder.instanceId);
    const extraEffects = Array.isArray(extras) ? extras : [extras];
    return [{ kind: "grant_trait", targetId: holder.instanceId, traitId }, ...extraEffects];
  });
}

export const emblemHandlers: Readonly<Record<string, ItemHandler>> = {
  "cinderwell.item.kilnborn_emblem": emblemHandler("cinderwell.item.kilnborn_emblem", "cinderwell-kilnborn", (id) =>
    stat(id, "attackDamage", 18),
  ),
  "cinderwell.item.warden_emblem": emblemHandler("cinderwell.item.warden_emblem", "cinderwell-warden", (id) =>
    stat(id, "armor", 22),
  ),
  "cinderwell.item.wellward_emblem": emblemHandler("cinderwell.item.wellward_emblem", "cinderwell-wellward", (id) =>
    stat(id, "magicResist", 22),
  ),
  "cinderwell.item.hearthkeeper_emblem": emblemHandler(
    "cinderwell.item.hearthkeeper_emblem",
    "cinderwell-hearthkeeper",
    (id) => stat(id, "maxHealth", 220),
  ),
  "cinderwell.item.hexbinder_emblem": emblemHandler("cinderwell.item.hexbinder_emblem", "cinderwell-hexbinder", (id) =>
    stat(id, "abilityPower", 22),
  ),
  "cinderwell.item.longshot_emblem": emblemHandler("cinderwell.item.longshot_emblem", "cinderwell-longshot", (id) =>
    stat(id, "attackSpeedPercent", 18),
  ),
  "cinderwell.item.sparrer_emblem": emblemHandler("cinderwell.item.sparrer_emblem", "cinderwell-sparrer", (id) => [
    stat(id, "critChancePercent", 15),
    stat(id, "dodgeChancePercent", 12),
  ]),
  "cinderwell.item.cinderseer_emblem": onlyTriggers(
    "cinderwell.item.cinderseer_emblem",
    ["equip", "combat_start", "attack"],
    (input, holder) => {
      if (input.trigger === "attack") {
        return [{ kind: "grant_mana", targetId: holder.instanceId, amount: 8 }];
      }
      return [
        { kind: "grant_trait", targetId: holder.instanceId, traitId: "cinderwell-cinderseer" },
        stat(holder.instanceId, "startingMana", 20),
        stat(holder.instanceId, "manaPerAttack", 8),
      ];
    },
  ),
  "cinderwell.item.anvilkin_emblem": emblemHandler("cinderwell.item.anvilkin_emblem", "cinderwell-anvilkin", (id) => [
    stat(id, "maxHealth", 160),
    { kind: "damage_reduction", targetId: id, amount: 12, hits: 3 },
  ]),
};

export const radiantHandlers: Readonly<Record<string, ItemHandler>> = {
  "cinderwell.item.cinderforged_twinkiln": (input) => {
    const holder = requireHolder(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.cinderforged_twinkiln", [stat(holder.instanceId, "attackDamage", 54)]);
    }
    if (input.trigger === "attack" && input.attackIndex > 0 && input.attackIndex % 3 === 0) {
      const target = nearestEnemy(input, holder);
      if (target === undefined) {
        return resolution("cinderwell.item.cinderforged_twinkiln", []);
      }
      return resolution("cinderwell.item.cinderforged_twinkiln", [
        { kind: "damage", targetId: target.instanceId, amount: 70, damageType: "true" },
      ]);
    }
    return resolution("cinderwell.item.cinderforged_twinkiln", []);
  },
  "cinderwell.item.cinderforged_twinhearth": (input) => {
    const holder = requireHolder(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.cinderforged_twinhearth", [stat(holder.instanceId, "maxHealth", 660)]);
    }
    if (input.trigger === "tick" && input.tick > 0 && input.tick % 10 === 0 && holder.currentHealth * 2 < holder.maxHealth) {
      return resolution("cinderwell.item.cinderforged_twinhearth", [
        { kind: "heal", targetId: holder.instanceId, amount: 32 },
      ]);
    }
    return resolution("cinderwell.item.cinderforged_twinhearth", []);
  },
  "cinderwell.item.cinderforged_wellhex": (input) => {
    const holder = requireHolder(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.cinderforged_wellhex", [
        stat(holder.instanceId, "abilityPower", 40),
        stat(holder.instanceId, "startingMana", 50),
        stat(holder.instanceId, "manaPerAttack", 12),
      ]);
    }
    if (input.trigger === "attack") {
      return resolution("cinderwell.item.cinderforged_wellhex", [
        { kind: "grant_mana", targetId: holder.instanceId, amount: 12 },
      ]);
    }
    if (input.trigger === "tick" && input.tick > 0 && input.tick % 15 === 0) {
      return resolution("cinderwell.item.cinderforged_wellhex", [
        { kind: "grant_mana", targetId: holder.instanceId, amount: 12 },
      ]);
    }
    return resolution("cinderwell.item.cinderforged_wellhex", []);
  },
  "cinderwell.item.cinderforged_kilnbow": (input) => {
    const holder = requireHolder(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.cinderforged_kilnbow", [
        stat(holder.instanceId, "attackDamage", 28),
        stat(holder.instanceId, "attackSpeedPercent", 28),
      ]);
    }
    if (input.trigger === "attack" && input.attackIndex > 0 && input.attackIndex % 2 === 0) {
      const extras = livingEnemies(input, holder).filter(
        (enemy) => enemy.instanceId !== nearestEnemy(input, holder)?.instanceId,
      );
      const second = extras[0];
      if (second === undefined) {
        return resolution("cinderwell.item.cinderforged_kilnbow", []);
      }
      return resolution("cinderwell.item.cinderforged_kilnbow", [
        { kind: "cleave", targetId: second.instanceId, amount: 55 },
      ]);
    }
    return resolution("cinderwell.item.cinderforged_kilnbow", []);
  },
};

export const artifactHandlers: Readonly<Record<string, ItemHandler>> = {
  "cinderwell.item.twinloom_relic": onlyTriggers("cinderwell.item.twinloom_relic", ["equip", "combat_start"], (_input, holder) => {
    const firstTrait = holder.traitIds[0];
    const effects = [stat(holder.instanceId, "armor", 12), stat(holder.instanceId, "magicResist", 12)];
    if (firstTrait !== undefined) {
      return [...effects, { kind: "grant_trait" as const, targetId: holder.instanceId, traitId: firstTrait }];
    }
    return effects;
  }),
  "cinderwell.item.cinder_crown": onlyTriggers("cinderwell.item.cinder_crown", ["equip", "combat_start"], (_input, holder) => [
    { kind: "extra_item_slot", targetId: holder.instanceId, slots: 1 },
    stat(holder.instanceId, "attackSpeedPercent", 10),
  ]),
  "cinderwell.item.ash_reliquary": onlyTriggers("cinderwell.item.ash_reliquary", ["combat_start"], (_input, holder) => [
    { kind: "untargetable", targetId: holder.instanceId, durationTicks: 20 },
    stat(holder.instanceId, "magicResist", 15),
  ]),
  "cinderwell.item.glass_phylactery": onlyTriggers("cinderwell.item.glass_phylactery", ["death"], (input, holder) => {
    if (input.stacks > 0) {
      return [];
    }
    return [
      { kind: "revive", targetId: holder.instanceId, health: 280 },
      { kind: "add_stack", stackId: "glass_phylactery", delta: 1, max: 1 },
    ];
  }),
  "cinderwell.item.kiln_heart": onlyTriggers("cinderwell.item.kiln_heart", ["equip", "combat_start"], (input, holder) => {
    const effects = [stat(holder.instanceId, "maxHealth", 80)];
    if (input.trigger === "combat_start") {
      for (const ally of livingAllies(input, holder)) {
        if (hexDistance(holder, ally) <= 2) {
          effects.push(stat(ally.instanceId, "armor", 18));
        }
      }
    }
    return effects;
  }),
  "cinderwell.item.storm_loom": (input) => {
    const holder = requireHolder(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.storm_loom", [stat(holder.instanceId, "attackSpeedPercent", 12)]);
    }
    if (input.trigger === "attack") {
      const targets = livingEnemies(input, holder).slice(0, 2);
      return resolution(
        "cinderwell.item.storm_loom",
        targets.map((target) => ({
          kind: "chain" as const,
          targetId: target.instanceId,
          amount: 40,
          jumps: 2,
        })),
      );
    }
    return resolution("cinderwell.item.storm_loom", []);
  },
  "cinderwell.item.orchard_seed": (input) => {
    const holder = requireHolder(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.orchard_seed", [stat(holder.instanceId, "maxHealth", 100)]);
    }
    if (input.trigger === "death") {
      return resolution("cinderwell.item.orchard_seed", [
        {
          kind: "summon",
          summonId: "cinderwell-orchard-seedling",
          hexQ: holder.hexQ,
          hexR: holder.hexR,
          count: 1,
        },
      ]);
    }
    return resolution("cinderwell.item.orchard_seed", []);
  },
  "cinderwell.item.hollow_mask": (input) => {
    const holder = requireHolder(input);
    if (input.trigger === "combat_start" || input.trigger === "equip") {
      return resolution("cinderwell.item.hollow_mask", [stat(holder.instanceId, "attackDamage", 14)]);
    }
    if (input.trigger === "attack" && input.stacks === 0) {
      const target = nearestEnemy(input, holder);
      if (target === undefined) {
        return resolution("cinderwell.item.hollow_mask", []);
      }
      return resolution("cinderwell.item.hollow_mask", [
        { kind: "stun", targetId: target.instanceId, durationTicks: 12 },
        { kind: "add_stack", stackId: "hollow_mask", delta: 1, max: 1 },
      ]);
    }
    return resolution("cinderwell.item.hollow_mask", []);
  },
};

function recipeKey(left: string, right: string): string {
  return [left, right].sort((a, b) => a.localeCompare(b)).join("+");
}

const completedByRecipe = new Map(
  CINDERWELL_COMPLETED_ITEMS.flatMap((item) => {
    if (item.recipe === null) {
      return [];
    }
    return [[recipeKey(item.recipe[0], item.recipe[1]), item.id] as const];
  }),
);

export const consumableHandlers: Readonly<Record<string, ItemHandler>> = {
  "cinderwell.item.reforge_shears": onlyTriggers("cinderwell.item.reforge_shears", ["planning_use"], (_input, holder) => [
    { kind: "remove_items", targetId: holder.instanceId },
  ]),
  "cinderwell.item.kiln_duplicator": onlyTriggers("cinderwell.item.kiln_duplicator", ["planning_use"], (input) => {
    const targetId = input.targetItemIds[0];
    const component = CINDERWELL_COMPONENTS.find((entry) => entry.id === targetId);
    if (component === undefined) {
      return [];
    }
    return [{ kind: "duplicate_component", componentId: component.id }];
  }),
  "cinderwell.item.cinder_ingot": onlyTriggers("cinderwell.item.cinder_ingot", ["planning_use"], () => [
    { kind: "grant_gold", amount: 3 },
  ]),
  "cinderwell.item.champion_duplicator": onlyTriggers("cinderwell.item.champion_duplicator", ["planning_use"], () => [
    { kind: "duplicate_champion", maxCost: 3 },
  ]),
  "cinderwell.item.item_reforge": onlyTriggers("cinderwell.item.item_reforge", ["planning_use"], (input) => {
    const targetId = input.targetItemIds[0];
    const currentIndex = CINDERWELL_COMPLETED_ITEMS.findIndex((entry) => entry.id === targetId);
    if (currentIndex < 0) {
      return [];
    }
    const next =
      CINDERWELL_COMPLETED_ITEMS[(currentIndex + 1) % CINDERWELL_COMPLETED_ITEMS.length] ??
      CINDERWELL_COMPLETED_ITEMS[0];
    if (next === undefined || next.id === targetId) {
      return [];
    }
    return [{ kind: "reforge_item", itemId: next.id }];
  }),
  "cinderwell.item.lucky_cinder_chest": onlyTriggers("cinderwell.item.lucky_cinder_chest", ["planning_use"], (input) => {
    const index = Math.abs(input.tick + input.attackIndex) % CINDERWELL_COMPLETED_ITEMS.length;
    const chosen = CINDERWELL_COMPLETED_ITEMS[index];
    if (chosen === undefined) {
      return [];
    }
    return [{ kind: "grant_random_completed", itemId: chosen.id }];
  }),
  "cinderwell.item.training_post": onlyTriggers("cinderwell.item.training_post", ["planning_use"], () => [
    { kind: "place_training_dummy", health: 650 },
  ]),
  "cinderwell.item.magnetic_loom": onlyTriggers("cinderwell.item.magnetic_loom", ["planning_use"], (input) => {
    const leftId = input.targetItemIds[0];
    const rightId = input.targetItemIds[1];
    if (leftId === undefined || rightId === undefined) {
      return [];
    }
    const resultId = completedByRecipe.get(recipeKey(leftId, rightId));
    if (resultId === undefined) {
      return [];
    }
    return [{ kind: "reforge_item", itemId: resultId }];
  }),
};
