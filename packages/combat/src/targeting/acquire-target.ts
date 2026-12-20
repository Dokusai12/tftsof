import type { UnitInstanceId } from "@cinderwell/protocol";

import { hexDistance } from "../movement/hex-grid.js";
import { isUntargetable, type CombatRuntimeUnit } from "../simulation/state.js";

export function compareUnitIds(left: UnitInstanceId, right: UnitInstanceId): number {
  if (left < right) {
    return -1;
  }
  if (left > right) {
    return 1;
  }
  return 0;
}

export function livingEnemies(
  unit: CombatRuntimeUnit,
  units: readonly CombatRuntimeUnit[],
  tick = 0,
): CombatRuntimeUnit[] {
  return units.filter(
    (candidate) =>
      candidate.alive &&
      candidate.team !== unit.team &&
      !isUntargetable(candidate, tick),
  );
}

/**
 * Assumption targeting: retain a living current target; otherwise closest
 * living enemy, then lowest instanceId. Official Set 19 targeting is undocumented.
 */
export function acquireTarget(
  unit: CombatRuntimeUnit,
  units: readonly CombatRuntimeUnit[],
  tick = 0,
): CombatRuntimeUnit | null {
  if (unit.targetId !== null) {
    const current = units.find((candidate) => candidate.instanceId === unit.targetId);
    if (
      current !== undefined &&
      current.alive &&
      current.team !== unit.team &&
      !isUntargetable(current, tick)
    ) {
      return current;
    }
  }

  const enemies = livingEnemies(unit, units, tick);
  if (enemies.length === 0) {
    return null;
  }

  enemies.sort((left, right) => {
    const distanceDelta =
      hexDistance(unit.hex, left.hex) - hexDistance(unit.hex, right.hex);
    if (distanceDelta !== 0) {
      return distanceDelta;
    }
    return compareUnitIds(left.instanceId, right.instanceId);
  });

  return enemies[0] ?? null;
}
