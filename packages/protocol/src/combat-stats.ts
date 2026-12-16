import { z } from "zod";

/**
 * Combat stats carried on a unit snapshot.
 *
 * These are the fight-time values for that unit, already adjusted for star
 * level by the match engine. They are not a content-pack schema and they are
 * not official Set 19 balance numbers.
 */
export interface ChampionCombatStats {
  readonly maxHealth: number;
  readonly attackDamage: number;
  readonly armor: number;
  readonly attackRange: number;
  readonly attackIntervalTicks: number;
  readonly moveIntervalTicks: number;
}

export const championCombatStatsSchema = z.strictObject({
  maxHealth: z.number().int().positive(),
  attackDamage: z.number().int().nonnegative(),
  armor: z.number().int(),
  attackRange: z.number().int().positive(),
  attackIntervalTicks: z.number().int().positive(),
  moveIntervalTicks: z.number().int().positive(),
});
