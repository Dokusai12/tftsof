import type { ChampionCombatStats } from "@cinderwell/protocol";

import { CINDERWELL_ROSTER_CATALOGUE } from "../roster/champions.js";
import { CINDERWELL_PVE_ENEMY_TYPES } from "./pve.js";

/**
 * Labelled placeholder 1-star combat stats for the Cinderwell roster.
 * The shared champion schema has no stats fields, and reference champion
 * stats were not copied. These values exist so a roster match can snapshot
 * boards. They are not sourced balance.
 */
export function labelledRosterCombatStats(cost: number): ChampionCombatStats {
  const tier = Math.max(1, cost);
  return {
    maxHealth: 420 + tier * 80,
    attackDamage: 36 + tier * 8,
    armor: 12 + tier * 4,
    attackRange: tier >= 4 ? 3 : 1,
    attackIntervalTicks: 20,
    moveIntervalTicks: 8,
  };
}

export const CINDERWELL_ROSTER_COMBAT_STATS: Readonly<Record<string, ChampionCombatStats>> =
  Object.fromEntries(
    CINDERWELL_ROSTER_CATALOGUE.map((champion) => [
      champion.id,
      labelledRosterCombatStats(champion.cost),
    ]),
  );

export const CINDERWELL_PVE_COMBAT_STATS: Readonly<Record<string, ChampionCombatStats>> =
  Object.fromEntries(CINDERWELL_PVE_ENEMY_TYPES.map((enemy) => [enemy.id, enemy.stats]));
