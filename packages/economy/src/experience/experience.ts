import type { PlayerState } from "@cinderwell/protocol";

import { spendGold } from "../gold/gold.js";
import { economyFail, economyOk, type EconomyResult } from "../result.js";
import {
  CINDERWELL_ECONOMY_TABLES,
  type EconomyTables,
} from "../tables/economy-tables.js";

export function experienceRequiredToReach(
  level: number,
  tables: EconomyTables = CINDERWELL_ECONOMY_TABLES,
): number | null {
  const required = tables.experienceToReachLevel.value[level];
  return required === undefined ? null : required;
}

export function applyExperience(
  player: PlayerState,
  amount: number,
  tables: EconomyTables = CINDERWELL_ECONOMY_TABLES,
): EconomyResult<PlayerState> {
  if (!Number.isInteger(amount) || amount < 0) {
    return economyFail("Experience gain must be a non-negative integer.");
  }

  let experience = player.experience + amount;
  let level = player.level;

  while (true) {
    const nextLevel = level + 1;
    const required = experienceRequiredToReach(nextLevel, tables);
    if (required === null) {
      break;
    }
    if (experience < required) {
      break;
    }
    experience -= required;
    level = nextLevel;
  }

  return economyOk({
    ...player,
    experience,
    level,
  });
}

export function grantPassiveExperience(
  player: PlayerState,
  tables: EconomyTables = CINDERWELL_ECONOMY_TABLES,
): EconomyResult<PlayerState> {
  return applyExperience(player, tables.passiveExperiencePerRound.value, tables);
}

export function buyExperience(
  player: PlayerState,
  tables: EconomyTables = CINDERWELL_ECONOMY_TABLES,
): EconomyResult<PlayerState> {
  const nextRequired = experienceRequiredToReach(player.level + 1, tables);
  if (nextRequired === null && player.level >= 10) {
    return economyFail("No labelled XP requirement exists for the next level.");
  }

  const spent = spendGold(player.gold, tables.buyExperienceGold.value);
  if (!spent.ok) {
    return spent;
  }

  const withGold: PlayerState = { ...player, gold: spent.value };
  return applyExperience(withGold, tables.buyExperienceAmount.value, tables);
}
