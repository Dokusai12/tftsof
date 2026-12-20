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

export const APPLY_STATUS_KINDS = [
  "stun",
  "stun_immune",
  "cc_immune",
  "damage_immune",
  "untargetable",
] as const;
export type ApplyStatusKind = (typeof APPLY_STATUS_KINDS)[number];

export interface ApplyStatusEffect {
  readonly kind: "apply_status";
  readonly status: ApplyStatusKind;
  readonly durationTicks: number;
  readonly target: TargetSpec;
}

export interface ApplyDotEffect {
  readonly kind: "apply_dot";
  readonly damageType: AbilityDamageType;
  readonly amount: number;
  readonly amountFrom: AmountSource;
  readonly intervalTicks: number;
  readonly durationTicks: number;
  readonly target: TargetSpec;
}

export interface DashEffect {
  readonly kind: "dash";
  readonly hexes: number;
  readonly target: TargetSpec;
}

export interface KnockbackEffect {
  readonly kind: "knockback";
  readonly hexes: number;
  readonly target: TargetSpec;
}

export interface TeleportHexDestination {
  readonly kind: "hex";
  readonly hex: { readonly q: number; readonly r: number };
}

export interface TeleportAdjacentDestination {
  readonly kind: "adjacent_to_target";
}

export type TeleportDestination = TeleportHexDestination | TeleportAdjacentDestination;

export interface TeleportEffect {
  readonly kind: "teleport";
  readonly destination: TeleportDestination;
  readonly target?: TargetSpec | undefined;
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

export interface ChainEffect {
  readonly kind: "chain";
  readonly damageType: AbilityDamageType;
  readonly amount: number;
  readonly amountFrom: AmountSource;
  readonly bounces: number;
  readonly range: number;
  readonly falloffPercent?: number | undefined;
}

export interface ExecuteEffect {
  readonly kind: "execute";
  readonly healthPercent: number;
  readonly target: TargetSpec;
}

export interface ResurrectEffect {
  readonly kind: "resurrect";
  readonly healthPercent: number;
}

export type AbilityEffect =
  | DealDamageEffect
  | HealEffect
  | ShieldEffect
  | ApplyStatusEffect
  | ApplyDotEffect
  | DashEffect
  | KnockbackEffect
  | TeleportEffect
  | CreateProjectileEffect
  | SummonUnitEffect
  | ChainEffect
  | ExecuteEffect
  | ResurrectEffect;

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
    status: z.enum(APPLY_STATUS_KINDS),
    durationTicks: z.number().int().positive(),
    target: targetSpecSchema,
  }),
  z.strictObject({
    kind: z.literal("apply_dot"),
    damageType: z.enum(DAMAGE_TYPES),
    ...amountFields,
    intervalTicks: z.number().int().positive(),
    durationTicks: z.number().int().positive(),
    target: targetSpecSchema,
  }),
  z.strictObject({
    kind: z.literal("dash"),
    hexes: z.number().int().positive(),
    target: targetSpecSchema,
  }),
  z.strictObject({
    kind: z.literal("knockback"),
    hexes: z.number().int().positive(),
    target: targetSpecSchema,
  }),
  z.strictObject({
    kind: z.literal("teleport"),
    destination: z.discriminatedUnion("kind", [
      z.strictObject({
        kind: z.literal("hex"),
        hex: z.strictObject({
          q: z.number().int(),
          r: z.number().int(),
        }),
      }),
      z.strictObject({ kind: z.literal("adjacent_to_target") }),
    ]),
    target: targetSpecSchema.optional(),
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
  z.strictObject({
    kind: z.literal("chain"),
    damageType: z.enum(DAMAGE_TYPES),
    ...amountFields,
    bounces: z.number().int().nonnegative(),
    range: z.number().int().positive(),
    falloffPercent: z.number().int().nonnegative().optional(),
  }),
  z.strictObject({
    kind: z.literal("execute"),
    healthPercent: z.number().int().min(0).max(100),
    target: targetSpecSchema,
  }),
  z.strictObject({
    kind: z.literal("resurrect"),
    healthPercent: z.number().int().min(1).max(100),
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
