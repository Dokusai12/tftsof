import {
  augmentIdSchema,
  championIdSchema,
  encounterIdSchema,
  itemIdSchema,
  traitIdSchema,
  versionStringSchema,
} from "@cinderwell/protocol";
import { z } from "zod";

export const CONTENT_PACK_STATUSES = ["stub", "in_development", "release"] as const;
export type ContentPackStatus = (typeof CONTENT_PACK_STATUSES)[number];

export const abilityHandlerIdSchema = z
  .string()
  .min(1)
  .regex(/^[a-z][a-z0-9_.-]*$/, "Ability handler ids must be typed identifiers, not evaluated strings.");

export interface ChampionDefinition {
  readonly id: z.infer<typeof championIdSchema>;
  readonly name: string;
  readonly cost: number;
  readonly traitIds: readonly z.infer<typeof traitIdSchema>[];
  readonly abilityHandlerId: string;
  readonly unlockable: boolean;
}

export const championDefinitionSchema = z.strictObject({
  id: championIdSchema,
  name: z.string().min(1),
  cost: z.number().int().positive(),
  traitIds: z.array(traitIdSchema),
  abilityHandlerId: abilityHandlerIdSchema,
  unlockable: z.boolean(),
});

export interface TraitDefinition {
  readonly id: z.infer<typeof traitIdSchema>;
  readonly name: string;
  readonly breakpoints: readonly number[];
}

export const traitDefinitionSchema = z.strictObject({
  id: traitIdSchema,
  name: z.string().min(1),
  breakpoints: z.array(z.number().int().positive()),
});

export const ITEM_CATEGORIES = [
  "component",
  "completed",
  "emblem",
  "radiant",
  "artifact",
  "consumable",
  "other",
] as const;
export type ItemCategory = (typeof ITEM_CATEGORIES)[number];

export interface ItemDefinition {
  readonly id: z.infer<typeof itemIdSchema>;
  readonly name: string;
  readonly category: ItemCategory;
  readonly effectHandlerId: string;
}

export const itemDefinitionSchema = z.strictObject({
  id: itemIdSchema,
  name: z.string().min(1),
  category: z.enum(ITEM_CATEGORIES),
  effectHandlerId: abilityHandlerIdSchema,
});

export interface AugmentDefinition {
  readonly id: z.infer<typeof augmentIdSchema>;
  readonly name: string;
  readonly effectHandlerId: string;
  readonly changesMatchRules: boolean;
}

export const augmentDefinitionSchema = z.strictObject({
  id: augmentIdSchema,
  name: z.string().min(1),
  effectHandlerId: abilityHandlerIdSchema,
  changesMatchRules: z.boolean(),
});

export interface EncounterDefinition {
  readonly id: z.infer<typeof encounterIdSchema>;
  readonly name: string;
  readonly kind: "pve" | "loot" | "quest" | "opening";
}

export const encounterDefinitionSchema = z.strictObject({
  id: encounterIdSchema,
  name: z.string().min(1),
  kind: z.enum(["pve", "loot", "quest", "opening"]),
});

export interface ShopOddsRow {
  readonly level: number;
  readonly weightsByCost: Readonly<Record<string, number>>;
}

export const shopOddsRowSchema = z.strictObject({
  level: z.number().int().positive(),
  weightsByCost: z.record(z.string(), z.number().nonnegative()),
});

export interface RulesetDefinition {
  readonly rulesetVersion: z.infer<typeof versionStringSchema>;
  readonly shopOfferCount: number | null;
  readonly benchSlotCount: number | null;
  readonly boardColumns: number | null;
  readonly deploymentRowsPerPlayer: number | null;
  readonly shopOddsByLevel: readonly ShopOddsRow[];
  readonly notes: string;
}

export const rulesetDefinitionSchema = z.strictObject({
  rulesetVersion: versionStringSchema,
  shopOfferCount: z.number().int().positive().nullable(),
  benchSlotCount: z.number().int().positive().nullable(),
  boardColumns: z.number().int().positive().nullable(),
  deploymentRowsPerPlayer: z.number().int().positive().nullable(),
  shopOddsByLevel: z.array(shopOddsRowSchema),
  notes: z.string().min(1),
});

export interface BalanceTables {
  readonly notes: string;
}

export const balanceTablesSchema = z.strictObject({
  notes: z.string().min(1),
});
