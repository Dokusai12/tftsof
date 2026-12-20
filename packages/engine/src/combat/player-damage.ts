import type { CombatResult } from "@cinderwell/combat";

/**
 * Match-level player damage for Cinderwell.
 *
 * CombatInput has no stage, so `simulateCombat` still returns a survivor-count
 * placeholder. The match engine applies the stage table below instead of that
 * placeholder. Numbers come from project research in `docs/mechanics.md`
 * (Set 19 player-damage tables). They are not official patch 19.2 notes.
 *
 * Stage base damage is partially verified from Set 19 tables.
 * The +1 per surviving unit formula is the TFT Flow / TFTClimb statement.
 * NoxuTFT's cost/star sentence conflicts and remains unresolved.
 *
 * Unverified and therefore not applied:
 * - a losing player always takes at least 1 damage
 * - a timeout is a loss for both players
 * - PvE losses deal player damage (the same stage formula is used on a PvE
 *   loss only as an unverified continuation of the PvP path)
 */

export const PLAYER_DAMAGE_VERIFICATION = {
  stageBase: "partially_verified",
  survivorIncrement: "partially_verified",
  minimumOneDamage: "unverified",
  timeoutBothLose: "unverified",
  pveLossDamage: "unverified",
  costOrStarSurvivorDamage: "unverified",
} as const;

/** Stage base damage. Index is the stage number. Stage 8+ uses 150. */
export const STAGE_BASE_PLAYER_DAMAGE: readonly number[] = [
  0, // unused index 0
  0, // stage 1, partially verified
  2, // stage 2
  6,
  7,
  10,
  12,
  17,
  150, // stage 8+
];

export const SURVIVOR_PLAYER_DAMAGE = 1;

export function stageNumberFromLabel(stageLabel: string): number {
  const stage = Number.parseInt(stageLabel.split("-")[0] ?? "", 10);
  if (!Number.isInteger(stage) || stage < 1) {
    throw new Error(`Cannot read a stage number from '${stageLabel}'.`);
  }
  return stage;
}

export function stageBasePlayerDamage(stage: number): number {
  if (stage <= 1) {
    return STAGE_BASE_PLAYER_DAMAGE[1] ?? 0;
  }
  if (stage >= 8) {
    return STAGE_BASE_PLAYER_DAMAGE[8] ?? 150;
  }
  return STAGE_BASE_PLAYER_DAMAGE[stage] ?? 150;
}

export function matchPlayerDamage(stageLabel: string, survivingEnemyUnits: number): number {
  const survivors = Math.max(0, survivingEnemyUnits);
  return stageBasePlayerDamage(stageNumberFromLabel(stageLabel)) + survivors * SURVIVOR_PLAYER_DAMAGE;
}

/**
 * Damage the losing player takes after a decisive combat.
 * Draws deal 0 here: timeout-as-double-loss is unverified, and CombatResult
 * carries one damage field.
 */
export function playerDamageFromCombatResult(stageLabel: string, result: CombatResult): number {
  if (result.winner === "draw") {
    return 0;
  }
  return matchPlayerDamage(stageLabel, result.survivingUnits.length);
}
