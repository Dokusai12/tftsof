import type { ChampionCombatStats } from "@cinderwell/protocol";
import { z } from "zod";

import type { CombatUnitSnapshot } from "./contracts.js";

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

export type ResolvedCombatStats = ChampionCombatStats;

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
