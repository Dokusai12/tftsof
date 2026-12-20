import type { CombatContext } from "../simulation/context.js";
import type { CombatRuntimeUnit } from "../simulation/state.js";

export interface CritRoll {
  readonly critical: boolean;
  readonly rawDamage: number;
}

export function rollCriticalStrike(
  context: CombatContext,
  source: CombatRuntimeUnit,
  rawDamage: number,
): CritRoll {
  const raw = Math.max(0, Math.trunc(rawDamage));
  const chance = Math.max(0, Math.min(100, Math.trunc(source.critChancePercent)));
  if (chance <= 0 || raw === 0) {
    return { critical: false, rawDamage: raw };
  }
  const critical = chance >= 100 || context.rng.nextPercent() < chance;
  if (!critical) {
    return { critical: false, rawDamage: raw };
  }
  const multiplier = Math.max(100, Math.trunc(source.critDamagePercent));
  return {
    critical: true,
    rawDamage: Math.floor((raw * multiplier) / 100),
  };
}
