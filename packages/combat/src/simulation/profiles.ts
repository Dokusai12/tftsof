import type { ChampionCombatStats } from "@cinderwell/protocol";
import { z } from "zod";

import {
  abilityDefinitionSchema,
  type AbilityDefinition,
} from "../abilities/definitions.js";
import {
  DEFAULT_ABILITY_HANDLER_ID,
  DEFAULT_ABILITY_STATS,
} from "./constants.js";
import type { CombatUnitSnapshot } from "./contracts.js";
import type { AttackDelivery } from "./state.js";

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
});

export interface CombatSimulationConfig {
  readonly unitStats?: Readonly<Record<string, CombatUnitStatOverrides>> | undefined;
  readonly tickCap?: number | undefined;
  readonly abilityHandlers?: Readonly<Record<string, AbilityDefinition>> | undefined;
}

export const combatSimulationConfigSchema = z.strictObject({
  unitStats: z.record(z.string(), combatUnitStatOverridesSchema).optional(),
  tickCap: z.number().int().positive().optional(),
  abilityHandlers: z.record(z.string(), abilityDefinitionSchema).optional(),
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
  };
}
