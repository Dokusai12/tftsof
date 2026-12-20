import type { AxialCoord } from "@cinderwell/protocol";

import { occupancyMap } from "../simulation/setup.js";
import type { CombatContext } from "../simulation/context.js";
import type { CombatRuntimeUnit } from "../simulation/state.js";
import {
  compareHex,
  hexDistance,
  hexEquals,
  hexKey,
  isInBounds,
  neighbors,
} from "./hex-grid.js";

function isHexFree(
  context: CombatContext,
  hex: AxialCoord,
  mover: CombatRuntimeUnit,
): boolean {
  if (!isInBounds(hex, context.bounds)) {
    return false;
  }
  const occupant = occupancyMap(context.units).get(hexKey(hex));
  return occupant === undefined || occupant.instanceId === mover.instanceId;
}

function relocate(
  context: CombatContext,
  unit: CombatRuntimeUnit,
  to: AxialCoord,
  kind: "dash" | "knockback" | "teleport",
): boolean {
  if (!unit.alive || hexEquals(unit.hex, to) || !isHexFree(context, to, unit)) {
    return false;
  }
  const from = { q: unit.hex.q, r: unit.hex.r };
  unit.hex = { q: to.q, r: to.r };
  context.events.push({
    type: "unit_relocated",
    tick: context.tick,
    unitId: unit.instanceId,
    from,
    to: { q: to.q, r: to.r },
    kind,
  });
  return true;
}

export function dashToward(
  context: CombatContext,
  unit: CombatRuntimeUnit,
  targetHex: AxialCoord,
  hexes: number,
): boolean {
  const steps = Math.max(0, Math.trunc(hexes));
  if (!unit.alive || steps === 0) {
    return false;
  }
  let moved = false;
  for (let step = 0; step < steps; step += 1) {
    const options = neighbors(unit.hex, context.bounds)
      .filter((hex) => isHexFree(context, hex, unit))
      .sort((left, right) => {
        const distanceDelta =
          hexDistance(left, targetHex) - hexDistance(right, targetHex);
        if (distanceDelta !== 0) {
          return distanceDelta;
        }
        return compareHex(left, right);
      });
    const next = options[0];
    if (next === undefined) {
      break;
    }
    if (hexDistance(next, targetHex) >= hexDistance(unit.hex, targetHex) && step > 0) {
      break;
    }
    if (!relocate(context, unit, next, "dash")) {
      break;
    }
    moved = true;
    if (hexDistance(unit.hex, targetHex) <= 1) {
      break;
    }
  }
  return moved;
}

export function knockbackFrom(
  context: CombatContext,
  target: CombatRuntimeUnit,
  sourceHex: AxialCoord,
  hexes: number,
): boolean {
  const steps = Math.max(0, Math.trunc(hexes));
  if (!target.alive || steps === 0) {
    return false;
  }
  let moved = false;
  for (let step = 0; step < steps; step += 1) {
    const options = neighbors(target.hex, context.bounds)
      .filter((hex) => isHexFree(context, hex, target))
      .sort((left, right) => {
        const distanceDelta =
          hexDistance(right, sourceHex) - hexDistance(left, sourceHex);
        if (distanceDelta !== 0) {
          return distanceDelta;
        }
        return compareHex(left, right);
      });
    const next = options[0];
    if (next === undefined) {
      break;
    }
    if (hexDistance(next, sourceHex) <= hexDistance(target.hex, sourceHex)) {
      break;
    }
    if (!relocate(context, target, next, "knockback")) {
      break;
    }
    moved = true;
  }
  return moved;
}

export function teleportTo(
  context: CombatContext,
  unit: CombatRuntimeUnit,
  destination: AxialCoord,
): boolean {
  return relocate(context, unit, destination, "teleport");
}

export function adjacentEmptyHex(
  context: CombatContext,
  around: AxialCoord,
  mover: CombatRuntimeUnit,
): AxialCoord | null {
  const options = neighbors(around, context.bounds)
    .filter((hex) => isHexFree(context, hex, mover))
    .sort(compareHex);
  return options[0] ?? null;
}
