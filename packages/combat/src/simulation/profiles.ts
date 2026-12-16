import type { UnitInstanceId } from "@cinderwell/protocol";
import { z } from "zod";

import {
  DEFAULT_UNIT_STATS,
  STAR_ATTACK_DAMAGE_MULTIPLIER_PERCENT,
  STAR_HEALTH_MULTIPLIER_PERCENT,
} from "./constants.js";

export interface CombatUnitStatOverrides {
  readonly maxHealth?: number | undefined;
  readonly attackDamage?: number | undefined;
  readonly armor?: number | undefined;
  readonly attackRange?: number | undefined;
  readonly attackIntervalTicks?: number | undefined;
  readonly moveIntervalTicks?: number | undefined;
}

export const combatUnitStatOverridesSchema = z.strictObject({
  maxHealth: z.number().int().positive().optional(),
  attackDamage: z.number().int().nonnegative().optional(),
  armor: z.number().int().optional(),
  attackRange: z.number().int().positive().optional(),
  attackIntervalTicks: z.number().int().positive().optional(),
  moveIntervalTicks: z.number().int().positive().optional(),
});

export interface CombatSimulationConfig {
  readonly unitStats?: Readonly<Record<string, CombatUnitStatOverrides>> | undefined;
  readonly tickCap?: number | undefined;
}

export const combatSimulationConfigSchema = z.strictObject({
  unitStats: z.record(z.string(), combatUnitStatOverridesSchema).optional(),
  tickCap: z.number().int().positive().optional(),
});

export interface ResolvedCombatStats {
  readonly maxHealth: number;
  readonly attackDamage: number;
  readonly armor: number;
  readonly attackRange: number;
  readonly attackIntervalTicks: number;
  readonly moveIntervalTicks: number;
}

function starMultiplierPercent(
  table: readonly number[],
  starLevel: number,
): number {
  const index = Math.min(Math.max(starLevel, 1), table.length) - 1;
  return table[index] ?? 100;
}

function scaleStat(base: number, percent: number): number {
  return Math.max(1, Math.round((base * percent) / 100));
}

export function resolveCombatStats(
  instanceId: UnitInstanceId,
  starLevel: number,
  config: CombatSimulationConfig | undefined,
): ResolvedCombatStats {
  const overrides = config?.unitStats?.[instanceId];
  const healthPercent = starMultiplierPercent(
    STAR_HEALTH_MULTIPLIER_PERCENT.value,
    starLevel,
  );
  const damagePercent = starMultiplierPercent(
    STAR_ATTACK_DAMAGE_MULTIPLIER_PERCENT.value,
    starLevel,
  );

  return {
    maxHealth:
      overrides?.maxHealth ??
      scaleStat(DEFAULT_UNIT_STATS.maxHealth.value, healthPercent),
    attackDamage:
      overrides?.attackDamage ??
      scaleStat(DEFAULT_UNIT_STATS.attackDamage.value, damagePercent),
    armor: overrides?.armor ?? DEFAULT_UNIT_STATS.armor.value,
    attackRange: overrides?.attackRange ?? DEFAULT_UNIT_STATS.attackRange.value,
    attackIntervalTicks:
      overrides?.attackIntervalTicks ??
      DEFAULT_UNIT_STATS.attackIntervalTicks.value,
    moveIntervalTicks:
      overrides?.moveIntervalTicks ?? DEFAULT_UNIT_STATS.moveIntervalTicks.value,
  };
}
