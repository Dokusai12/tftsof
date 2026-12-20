import { ITEM_NUMBERS } from "./stats.js";
import { onlyTriggers, resolution, stat } from "./runtime.js";
import type { ItemHandler } from "./types.js";

export const componentHandlers: Readonly<Record<string, ItemHandler>> = {
  "cinderwell.item.kilnedge": onlyTriggers("cinderwell.item.kilnedge", ["equip", "combat_start"], (_input, holder) => [
    stat(holder.instanceId, "attackDamage", ITEM_NUMBERS.kilnedgeAd),
  ]),
  "cinderwell.item.platebark": onlyTriggers("cinderwell.item.platebark", ["equip", "combat_start"], (_input, holder) => [
    stat(holder.instanceId, "armor", ITEM_NUMBERS.platebarkArmor),
  ]),
  "cinderwell.item.wardglass": onlyTriggers("cinderwell.item.wardglass", ["equip", "combat_start"], (_input, holder) => [
    stat(holder.instanceId, "magicResist", ITEM_NUMBERS.wardglassMr),
  ]),
  "cinderwell.item.hearthcore": onlyTriggers("cinderwell.item.hearthcore", ["equip", "combat_start"], (_input, holder) => [
    stat(holder.instanceId, "maxHealth", ITEM_NUMBERS.hearthcoreHp),
  ]),
  "cinderwell.item.emberrod": onlyTriggers("cinderwell.item.emberrod", ["equip", "combat_start"], (_input, holder) => [
    stat(holder.instanceId, "abilityPower", ITEM_NUMBERS.emberrodAp),
  ]),
  "cinderwell.item.cadencebow": onlyTriggers("cinderwell.item.cadencebow", ["equip", "combat_start"], (_input, holder) => [
    stat(holder.instanceId, "attackSpeedPercent", ITEM_NUMBERS.cadencebowAs),
  ]),
  "cinderwell.item.critlatch": onlyTriggers("cinderwell.item.critlatch", ["equip", "combat_start"], (_input, holder) => [
    stat(holder.instanceId, "critChancePercent", ITEM_NUMBERS.critlatchCrit),
    stat(holder.instanceId, "dodgeChancePercent", ITEM_NUMBERS.critlatchDodge),
  ]),
  "cinderwell.item.welltear": (input) => {
    const handlerId = "cinderwell.item.welltear";
    if (input.trigger !== "equip" && input.trigger !== "combat_start" && input.trigger !== "attack") {
      return resolution(handlerId, []);
    }
    const holder = input.units.find((unit) => unit.instanceId === input.holderInstanceId);
    if (holder === undefined) {
      throw new Error(`Item holder '${input.holderInstanceId}' is missing.`);
    }
    if (input.trigger === "attack") {
      return resolution(handlerId, [{ kind: "grant_mana", targetId: holder.instanceId, amount: ITEM_NUMBERS.welltearAttackMana }]);
    }
    return resolution(handlerId, [
      stat(holder.instanceId, "startingMana", ITEM_NUMBERS.welltearStartMana),
      stat(holder.instanceId, "manaPerAttack", ITEM_NUMBERS.welltearAttackMana),
    ]);
  },
  "cinderwell.item.bracescale": onlyTriggers("cinderwell.item.bracescale", ["equip", "combat_start"], (_input, holder) => [
    stat(holder.instanceId, "maxHealth", ITEM_NUMBERS.bracescaleHp),
    {
      kind: "damage_reduction",
      targetId: holder.instanceId,
      amount: ITEM_NUMBERS.bracescaleBlock,
      hits: ITEM_NUMBERS.bracescaleHits,
    },
  ]),
  "cinderwell.item.traitloom": onlyTriggers("cinderwell.item.traitloom", ["equip", "combat_start"], (_input, holder) => [
    stat(holder.instanceId, "armor", ITEM_NUMBERS.traitloomArmor),
    stat(holder.instanceId, "magicResist", ITEM_NUMBERS.traitloomMr),
  ]),
};
