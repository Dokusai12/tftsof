import type { AxialCoord } from "@cinderwell/protocol";

import type { CombatRuntimeUnit } from "../simulation/state.js";
import { occupancyMap } from "../simulation/setup.js";
import {
  hexDistance,
  hexEquals,
  hexKey,
  isInBounds,
  type CombatBoardBounds,
} from "./hex-grid.js";
import { findHexPath, firstStep } from "./pathfind.js";

export function inAttackRange(
  unit: CombatRuntimeUnit,
  target: CombatRuntimeUnit,
): boolean {
  return hexDistance(unit.hex, target.hex) <= unit.attackRange;
}

export function chooseMoveStep(
  unit: CombatRuntimeUnit,
  target: CombatRuntimeUnit,
  units: readonly CombatRuntimeUnit[],
  bounds: CombatBoardBounds,
): AxialCoord | null {
  if (inAttackRange(unit, target)) {
    return null;
  }

  const occupied = occupancyMap(units);
  const isBlocked = (coord: AxialCoord): boolean => {
    const occupant = occupied.get(hexKey(coord));
    return occupant !== undefined && occupant.instanceId !== unit.instanceId;
  };
  const isGoal = (coord: AxialCoord): boolean => {
    if (!isInBounds(coord, bounds)) {
      return false;
    }
    if (hexEquals(coord, unit.hex)) {
      return hexDistance(coord, target.hex) <= unit.attackRange;
    }
    return !isBlocked(coord) && hexDistance(coord, target.hex) <= unit.attackRange;
  };

  const path = findHexPath({
    start: unit.hex,
    isGoal,
    isBlocked,
    bounds,
    heuristicTarget: target.hex,
    attackRange: unit.attackRange,
  });
  const step = firstStep(path);
  if (step === null) {
    return null;
  }
  if (isBlocked(step)) {
    return null;
  }
  return step;
}

export function applyMove(unit: CombatRuntimeUnit, to: AxialCoord): AxialCoord {
  const from = { q: unit.hex.q, r: unit.hex.r };
  unit.hex = { q: to.q, r: to.r };
  return from;
}
