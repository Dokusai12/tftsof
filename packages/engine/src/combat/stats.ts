import type { ChampionCombatStats } from "@cinderwell/protocol";

/**
 * Star multipliers used when snapshotting board units into CombatInput.
 * Health 1.8 / 3.24 and attack damage 1.5 / 2.25 are partially verified
 * community figures. Integer rounding is an assumption. Other stats stay
 * at the 1-star fixture value for this slice.
 */
const STAR_HEALTH_MULTIPLIER_PERCENT = [100, 180, 324] as const;
const STAR_ATTACK_DAMAGE_MULTIPLIER_PERCENT = [100, 150, 225] as const;

function starMultiplierPercent(table: readonly number[], starLevel: number): number {
  const index = Math.min(Math.max(starLevel, 1), table.length) - 1;
  return table[index] ?? 100;
}

function scaleStat(base: number, percent: number): number {
  return Math.max(1, Math.round((base * percent) / 100));
}

export function fightStatsForStarLevel(
  base: ChampionCombatStats,
  starLevel: number,
): ChampionCombatStats {
  return {
    maxHealth: scaleStat(base.maxHealth, starMultiplierPercent(STAR_HEALTH_MULTIPLIER_PERCENT, starLevel)),
    attackDamage: scaleStat(
      base.attackDamage,
      starMultiplierPercent(STAR_ATTACK_DAMAGE_MULTIPLIER_PERCENT, starLevel),
    ),
    armor: base.armor,
    attackRange: base.attackRange,
    attackIntervalTicks: base.attackIntervalTicks,
    moveIntervalTicks: base.moveIntervalTicks,
  };
}
