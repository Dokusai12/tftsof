import { z } from "zod";

import { DEFAULT_ABILITY_HANDLER_ID, NONE_ABILITY_HANDLER_ID } from "../simulation/constants.js";

export const TARGET_FILTERS = ["enemies", "allies", "self", "allies_and_self"] as const;
export type TargetFilter = (typeof TARGET_FILTERS)[number];

export interface CurrentTargetSpec {
  readonly kind: "current_target";
}

export interface SelfTargetSpec {
  readonly kind: "self";
}

export interface ClosestTargetSpec {
  readonly kind: "closest";
  readonly filter: TargetFilter;
  readonly range?: number | undefined;
}

export interface AllInRangeTargetSpec {
  readonly kind: "all_in_range";
  readonly filter: TargetFilter;
  readonly range: number;
  readonly maxCount?: number | undefined;
}

export interface SeededRandomTargetSpec {
  readonly kind: "seeded_random";
  readonly filter: TargetFilter;
  readonly range?: number | undefined;
}

export type TargetSpec =
  | CurrentTargetSpec
  | SelfTargetSpec
  | ClosestTargetSpec
  | AllInRangeTargetSpec
  | SeededRandomTargetSpec;

export const targetSpecSchema: z.ZodType<TargetSpec> = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("current_target") }),
  z.strictObject({ kind: z.literal("self") }),
  z.strictObject({
    kind: z.literal("closest"),
    filter: z.enum(TARGET_FILTERS),
    range: z.number().int().positive().optional(),
  }),
  z.strictObject({
    kind: z.literal("all_in_range"),
    filter: z.enum(TARGET_FILTERS),
    range: z.number().int().nonnegative(),
    maxCount: z.number().int().positive().optional(),
  }),
  z.strictObject({
    kind: z.literal("seeded_random"),
    filter: z.enum(TARGET_FILTERS),
    range: z.number().int().positive().optional(),
  }),
]);

export const DAMAGE_TYPES = ["physical", "magic", "true"] as const;
export type AbilityDamageType = (typeof DAMAGE_TYPES)[number];

export const AMOUNT_SOURCES = ["flat", "abilityPower", "attackDamage"] as const;
export type AmountSource = (typeof AMOUNT_SOURCES)[number];

export interface DealDamageEffect {
  readonly kind: "deal_damage";
  readonly damageType: AbilityDamageType;
  readonly amount: number;
  readonly amountFrom: AmountSource;
  readonly target: TargetSpec;
}

export interface HealEffect {
  readonly kind: "heal";
  readonly amount: number;
  readonly amountFrom: AmountSource;
  readonly target: TargetSpec;
}

export interface ShieldEffect {
  readonly kind: "shield";
  readonly amount: number;
  readonly amountFrom: AmountSource;
  readonly durationTicks?: number | undefined;
  readonly target: TargetSpec;
}

export interface ApplyStatusEffect {
  readonly kind: "apply_status";
  readonly status: "stun";
  readonly durationTicks: number;
  readonly target: TargetSpec;
}

export interface CreateProjectileEffect {
  readonly kind: "create_projectile";
  readonly damageType: AbilityDamageType;
  readonly amount: number;
  readonly amountFrom: AmountSource;
  readonly target: TargetSpec;
}

export interface SummonUnitEffect {
  readonly kind: "summon";
  readonly championId?: string | undefined;
  readonly count?: number | undefined;
}

export type AbilityEffect =
  | DealDamageEffect
  | HealEffect
  | ShieldEffect
  | ApplyStatusEffect
  | CreateProjectileEffect
  | SummonUnitEffect;

const amountFields = {
  amount: z.number().int().nonnegative(),
  amountFrom: z.enum(AMOUNT_SOURCES),
};

export const abilityEffectSchema: z.ZodType<AbilityEffect> = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("deal_damage"),
    damageType: z.enum(DAMAGE_TYPES),
    ...amountFields,
    target: targetSpecSchema,
  }),
  z.strictObject({
    kind: z.literal("heal"),
    ...amountFields,
    target: targetSpecSchema,
  }),
  z.strictObject({
    kind: z.literal("shield"),
    ...amountFields,
    durationTicks: z.number().int().positive().optional(),
    target: targetSpecSchema,
  }),
  z.strictObject({
    kind: z.literal("apply_status"),
    status: z.literal("stun"),
    durationTicks: z.number().int().positive(),
    target: targetSpecSchema,
  }),
  z.strictObject({
    kind: z.literal("create_projectile"),
    damageType: z.enum(DAMAGE_TYPES),
    ...amountFields,
    target: targetSpecSchema,
  }),
  z.strictObject({
    kind: z.literal("summon"),
    championId: z.string().min(1).optional(),
    count: z.number().int().positive().optional(),
  }),
]);

export interface AbilityDefinition {
  readonly handlerId: string;
  readonly range?: number | undefined;
  readonly effects: readonly AbilityEffect[];
}

export const abilityDefinitionSchema = z.strictObject({
  handlerId: z.string().min(1),
  range: z.number().int().positive().optional(),
  effects: z.array(abilityEffectSchema).min(1),
});

export const DEFAULT_STRIKE_ABILITY: AbilityDefinition = {
  handlerId: DEFAULT_ABILITY_HANDLER_ID.value,
  effects: [
    {
      kind: "deal_damage",
      damageType: "magic",
      amount: 0,
      amountFrom: "abilityPower",
      target: { kind: "current_target" },
    },
  ],
};

export const BUILTIN_ABILITY_HANDLERS: Readonly<Record<string, AbilityDefinition>> = {
  [DEFAULT_ABILITY_HANDLER_ID.value]: DEFAULT_STRIKE_ABILITY,
};

export function isCastingDisabled(handlerId: string, maxMana: number): boolean {
  return handlerId === NONE_ABILITY_HANDLER_ID || maxMana <= 0;
}
