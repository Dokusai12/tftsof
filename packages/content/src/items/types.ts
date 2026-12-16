export const ITEM_ROLES = [
  "offensive",
  "defensive",
  "mana",
  "utility",
  "special",
  "emblem",
  "consumable",
] as const;
export type ItemRole = (typeof ITEM_ROLES)[number];

export const ITEM_STATS = [
  "attackDamage",
  "abilityPower",
  "armor",
  "magicResist",
  "maxHealth",
  "attackSpeedPercent",
  "critChancePercent",
  "dodgeChancePercent",
  "startingMana",
  "manaPerAttack",
] as const;
export type ItemStat = (typeof ITEM_STATS)[number];

export const ITEM_TRIGGERS = [
  "equip",
  "combat_start",
  "attack",
  "hit_taken",
  "cast",
  "kill",
  "death",
  "tick",
  "heal",
  "dodge",
  "planning_use",
] as const;
export type ItemTrigger = (typeof ITEM_TRIGGERS)[number];

export interface ItemUnitView {
  readonly instanceId: string;
  readonly team: "ally" | "enemy";
  readonly currentHealth: number;
  readonly maxHealth: number;
  readonly hexQ: number;
  readonly hexR: number;
  readonly attackDamage: number;
  readonly abilityPower: number;
  readonly armor: number;
  readonly magicResist: number;
  readonly currentMana: number;
  readonly maxMana: number;
  readonly alive: boolean;
  readonly traitIds: readonly string[];
}

export interface ItemEffectInput {
  readonly trigger: ItemTrigger;
  readonly holderInstanceId: string;
  readonly units: readonly ItemUnitView[];
  readonly stacks: number;
  readonly tick: number;
  readonly attackIndex: number;
  readonly lastDamageType: "physical" | "magic" | "true" | null;
  readonly lastCrit: boolean;
  readonly targetItemIds: readonly string[];
}

export type ItemEffect =
  | {
      readonly kind: "modify_stat";
      readonly targetId: string;
      readonly stat: ItemStat;
      readonly delta: number;
      readonly durationTicks: number;
    }
  | {
      readonly kind: "grant_mana";
      readonly targetId: string;
      readonly amount: number;
    }
  | {
      readonly kind: "damage";
      readonly targetId: string;
      readonly amount: number;
      readonly damageType: "physical" | "magic" | "true";
    }
  | {
      readonly kind: "heal";
      readonly targetId: string;
      readonly amount: number;
    }
  | {
      readonly kind: "shield";
      readonly targetId: string;
      readonly amount: number;
      readonly durationTicks: number;
    }
  | {
      readonly kind: "omnivamp_percent";
      readonly targetId: string;
      readonly percent: number;
    }
  | {
      readonly kind: "damage_reduction";
      readonly targetId: string;
      readonly amount: number;
      readonly hits: number;
    }
  | {
      readonly kind: "shred";
      readonly targetId: string;
      readonly stat: "armor" | "magicResist";
      readonly amount: number;
      readonly durationTicks: number;
    }
  | {
      readonly kind: "grant_trait";
      readonly targetId: string;
      readonly traitId: string;
    }
  | {
      readonly kind: "grant_gold";
      readonly amount: number;
    }
  | {
      readonly kind: "summon";
      readonly summonId: string;
      readonly hexQ: number;
      readonly hexR: number;
      readonly count: number;
    }
  | {
      readonly kind: "revive";
      readonly targetId: string;
      readonly health: number;
    }
  | {
      readonly kind: "untargetable";
      readonly targetId: string;
      readonly durationTicks: number;
    }
  | {
      readonly kind: "stun";
      readonly targetId: string;
      readonly durationTicks: number;
    }
  | {
      readonly kind: "cleave";
      readonly targetId: string;
      readonly amount: number;
    }
  | {
      readonly kind: "chain";
      readonly targetId: string;
      readonly amount: number;
      readonly jumps: number;
    }
  | {
      readonly kind: "execute_threshold";
      readonly targetId: string;
      readonly healthPercent: number;
    }
  | {
      readonly kind: "extra_item_slot";
      readonly targetId: string;
      readonly slots: number;
    }
  | {
      readonly kind: "duplicate_component";
      readonly componentId: string;
    }
  | {
      readonly kind: "remove_items";
      readonly targetId: string;
    }
  | {
      readonly kind: "reforge_item";
      readonly itemId: string;
    }
  | {
      readonly kind: "grant_random_completed";
      readonly itemId: string;
    }
  | {
      readonly kind: "duplicate_champion";
      readonly maxCost: number;
    }
  | {
      readonly kind: "place_training_dummy";
      readonly health: number;
    }
  | {
      readonly kind: "add_stack";
      readonly stackId: string;
      readonly delta: number;
      readonly max: number;
    }
  | {
      readonly kind: "ability_crit";
      readonly targetId: string;
      readonly enabled: boolean;
    }
  | {
      readonly kind: "guaranteed_crit";
      readonly targetId: string;
    };

export interface ItemResolution {
  readonly handlerId: string;
  readonly effects: readonly ItemEffect[];
}

export type ItemHandler = (input: ItemEffectInput) => ItemResolution;

export interface ItemCatalogueEntry {
  readonly id: string;
  readonly name: string;
  readonly category: "component" | "completed" | "emblem" | "radiant" | "artifact" | "consumable" | "other";
  readonly role: ItemRole;
  readonly effectHandlerId: string;
  readonly description: string;
  readonly implemented: boolean;
  readonly unique: boolean;
  readonly recipe: readonly [string, string] | null;
  readonly emblemTraitId: string | null;
}
