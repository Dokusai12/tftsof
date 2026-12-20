import type { ChampionCombatStats } from "@cinderwell/protocol";
import { z } from "zod";

import {
  abilityDefinitionSchema,
  type AbilityDefinition,
} from "../abilities/definitions.js";
import type { ContentAbilityHandler } from "../abilities/content-handlers.js";
import {
  ATTACK_WINDUP,
  CRITICAL_STRIKE,
  DEFAULT_ABILITY_HANDLER_ID,
  DEFAULT_ABILITY_STATS,
  RESURRECTION_DEFAULTS,
} from "./constants.js";
import type { CombatUnitSnapshot } from "./contracts.js";
import {
  IMMUNITY_STATUS_KINDS,
  type AttackDelivery,
  type ImmunityStatusKind,
} from "./state.js";

export interface CombatUnitStatOverrides {
  readonly maxHealth?: number | undefined;
  readonly attackDamage?: number | undefined;
  readonly armor?: number | undefined;
  readonly attackRange?: number | undefined;
  readonly attackIntervalTicks?: number | undefined;
  readonly moveIntervalTicks?: number | undefined;
  readonly maxMana?: number | undefined;
  readonly startingMana?: number | undefined;
  readonly manaPerAttack?: number | undefined;
  readonly manaPerDamageTaken?: number | undefined;
  readonly magicResist?: number | undefined;
  readonly abilityPower?: number | undefined;
  readonly manaLockTicks?: number | undefined;
  readonly abilityHandlerId?: string | undefined;
  readonly attackDelivery?: AttackDelivery | undefined;
  readonly startingShield?: number | undefined;
  readonly startingStunTicks?: number | undefined;
  readonly critChancePercent?: number | undefined;
  readonly critDamagePercent?: number | undefined;
  readonly windupTicks?: number | undefined;
  readonly startingImmunities?: readonly ImmunityStatusKind[] | undefined;
  readonly resurrectCharges?: number | undefined;
  readonly resurrectDelayTicks?: number | undefined;
  readonly resurrectHealthPercent?: number | undefined;
  readonly onDeathHandlerId?: string | undefined;
  readonly onKillHandlerId?: string | undefined;
}

export const combatUnitStatOverridesSchema = z.strictObject({
  maxHealth: z.number().int().positive().optional(),
  attackDamage: z.number().int().nonnegative().optional(),
  armor: z.number().int().optional(),
  attackRange: z.number().int().positive().optional(),
  attackIntervalTicks: z.number().int().positive().optional(),
  moveIntervalTicks: z.number().int().positive().optional(),
  maxMana: z.number().int().nonnegative().optional(),
  startingMana: z.number().int().nonnegative().optional(),
  manaPerAttack: z.number().int().nonnegative().optional(),
  manaPerDamageTaken: z.number().int().nonnegative().optional(),
  magicResist: z.number().int().optional(),
  abilityPower: z.number().int().nonnegative().optional(),
  manaLockTicks: z.number().int().nonnegative().optional(),
  abilityHandlerId: z.string().min(1).optional(),
  attackDelivery: z.enum(["auto", "melee", "projectile"]).optional(),
  startingShield: z.number().int().nonnegative().optional(),
  startingStunTicks: z.number().int().nonnegative().optional(),
  critChancePercent: z.number().int().min(0).max(100).optional(),
  critDamagePercent: z.number().int().min(100).optional(),
  windupTicks: z.number().int().nonnegative().optional(),
  startingImmunities: z.array(z.enum(IMMUNITY_STATUS_KINDS)).optional(),
  resurrectCharges: z.number().int().nonnegative().optional(),
  resurrectDelayTicks: z.number().int().positive().optional(),
  resurrectHealthPercent: z.number().int().min(1).max(100).optional(),
  onDeathHandlerId: z.string().min(1).optional(),
  onKillHandlerId: z.string().min(1).optional(),
});

export interface CombatSimulationConfig {
  readonly unitStats?: Readonly<Record<string, CombatUnitStatOverrides>> | undefined;
  readonly tickCap?: number | undefined;
  readonly abilityHandlers?: Readonly<Record<string, AbilityDefinition>> | undefined;
  readonly overtimeStartTick?: number | undefined;
  /**
   * Function handlers are not part of the JSON schema. simulateCombat keeps
   * them after parsing the serializable config fields.
   */
  readonly contentAbilityHandlers?: Readonly<Record<string, ContentAbilityHandler>> | undefined;
}

export const combatSimulationConfigSchema = z.strictObject({
  unitStats: z.record(z.string(), combatUnitStatOverridesSchema).optional(),
  tickCap: z.number().int().positive().optional(),
  abilityHandlers: z.record(z.string(), abilityDefinitionSchema).optional(),
  overtimeStartTick: z.number().int().nonnegative().optional(),
});

export type ResolvedCombatStats = ChampionCombatStats;

export interface ResolvedAbilityStats {
  readonly maxMana: number;
  readonly startingMana: number;
  readonly manaPerAttack: number;
  readonly manaPerDamageTaken: number;
  readonly magicResist: number;
  readonly abilityPower: number;
  readonly manaLockTicks: number;
  readonly abilityHandlerId: string;
  readonly attackDelivery: AttackDelivery;
  readonly startingShield: number;
  readonly startingStunTicks: number;
  readonly critChancePercent: number;
  readonly critDamagePercent: number;
  readonly windupTicks: number;
  readonly startingImmunities: readonly ImmunityStatusKind[];
  readonly resurrectCharges: number;
  readonly resurrectDelayTicks: number;
  readonly resurrectHealthPercent: number;
  readonly onDeathHandlerId: string | null;
  readonly onKillHandlerId: string | null;
}

export function resolveCombatStats(
  snapshot: CombatUnitSnapshot,
  config: CombatSimulationConfig | undefined,
): ResolvedCombatStats {
  const overrides = config?.unitStats?.[snapshot.instanceId];
  return {
    maxHealth: overrides?.maxHealth ?? snapshot.stats.maxHealth,
    attackDamage: overrides?.attackDamage ?? snapshot.stats.attackDamage,
    armor: overrides?.armor ?? snapshot.stats.armor,
    attackRange: overrides?.attackRange ?? snapshot.stats.attackRange,
    attackIntervalTicks:
      overrides?.attackIntervalTicks ?? snapshot.stats.attackIntervalTicks,
    moveIntervalTicks:
      overrides?.moveIntervalTicks ?? snapshot.stats.moveIntervalTicks,
  };
}

export function resolveAbilityStats(
  snapshot: CombatUnitSnapshot,
  config: CombatSimulationConfig | undefined,
): ResolvedAbilityStats {
  const overrides = config?.unitStats?.[snapshot.instanceId];
  const maxMana = overrides?.maxMana ?? DEFAULT_ABILITY_STATS.maxMana.value;
  const startingMana = Math.min(
    maxMana,
    overrides?.startingMana ?? DEFAULT_ABILITY_STATS.startingMana.value,
  );
  return {
    maxMana,
    startingMana,
    manaPerAttack: overrides?.manaPerAttack ?? DEFAULT_ABILITY_STATS.manaPerAttack.value,
    manaPerDamageTaken:
      overrides?.manaPerDamageTaken ?? DEFAULT_ABILITY_STATS.manaPerDamageTaken.value,
    magicResist: overrides?.magicResist ?? DEFAULT_ABILITY_STATS.magicResist.value,
    abilityPower: overrides?.abilityPower ?? DEFAULT_ABILITY_STATS.abilityPower.value,
    manaLockTicks: overrides?.manaLockTicks ?? DEFAULT_ABILITY_STATS.manaLockTicks.value,
    abilityHandlerId: overrides?.abilityHandlerId ?? DEFAULT_ABILITY_HANDLER_ID.value,
    attackDelivery: overrides?.attackDelivery ?? "auto",
    startingShield: overrides?.startingShield ?? 0,
    startingStunTicks: overrides?.startingStunTicks ?? 0,
    critChancePercent:
      overrides?.critChancePercent ?? CRITICAL_STRIKE.defaultChancePercent.value,
    critDamagePercent:
      overrides?.critDamagePercent ?? CRITICAL_STRIKE.defaultDamagePercent.value,
    windupTicks: overrides?.windupTicks ?? ATTACK_WINDUP.defaultTicks.value,
    startingImmunities: overrides?.startingImmunities ?? [],
    resurrectCharges: overrides?.resurrectCharges ?? 0,
    resurrectDelayTicks:
      overrides?.resurrectDelayTicks ?? RESURRECTION_DEFAULTS.delayTicks.value,
    resurrectHealthPercent:
      overrides?.resurrectHealthPercent ?? RESURRECTION_DEFAULTS.healthPercent.value,
    onDeathHandlerId: overrides?.onDeathHandlerId ?? null,
    onKillHandlerId: overrides?.onKillHandlerId ?? null,
  };
}
