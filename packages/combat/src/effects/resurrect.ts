import type { UnitInstanceId } from "@cinderwell/protocol";

import { hexKey } from "../movement/hex-grid.js";
import { adjacentEmptyHex } from "../movement/forced.js";
import type { CombatContext } from "../simulation/context.js";
import { occupancyMap } from "../simulation/setup.js";
import type { CombatRuntimeUnit } from "../simulation/state.js";
import { compareUnitIds } from "../targeting/acquire-target.js";

export function resurrectUnit(
  context: CombatContext,
  unit: CombatRuntimeUnit,
  healthPercent: number,
  sourceId: UnitInstanceId,
): boolean {
  if (unit.alive) {
    return false;
  }

  const occupied = occupancyMap(context.units);
  const occupant = occupied.get(hexKey(unit.hex));
  if (occupant !== undefined && occupant.instanceId !== unit.instanceId) {
    const fallback = adjacentEmptyHex(context, unit.hex, unit);
    if (fallback === null) {
      context.events.push({
        type: "resurrection_failed",
        tick: context.tick,
        unitId: unit.instanceId,
        reason: "no_empty_hex",
      });
      return false;
    }
    unit.hex = { q: fallback.q, r: fallback.r };
  }

  const percent = Math.max(1, Math.min(100, Math.trunc(healthPercent)));
  unit.alive = true;
  unit.health = Math.max(1, Math.floor((unit.maxHealth * percent) / 100));
  unit.targetId = null;
  unit.windup = null;
  unit.nextAttackTick = context.tick + 1;
  unit.nextMoveTick = context.tick + 1;
  context.events.push({
    type: "unit_resurrected",
    tick: context.tick,
    sourceId,
    unitId: unit.instanceId,
    health: unit.health,
    hex: { q: unit.hex.q, r: unit.hex.r },
  });
  return true;
}

export function findDeadAlly(
  context: CombatContext,
  source: CombatRuntimeUnit,
): CombatRuntimeUnit | null {
  const dead = context.units
    .filter((unit) => !unit.alive && unit.team === source.team)
    .sort((left, right) => compareUnitIds(left.instanceId, right.instanceId));
  return dead[0] ?? null;
}

export function processPendingResurrections(context: CombatContext): void {
  const due = context.pendingResurrections
    .filter((entry) => entry.atTick <= context.tick)
    .sort((left, right) => compareUnitIds(left.unitId, right.unitId));
  context.pendingResurrections = context.pendingResurrections.filter(
    (entry) => entry.atTick > context.tick,
  );
  for (const entry of due) {
    const unit = context.units.find((candidate) => candidate.instanceId === entry.unitId);
    if (unit === undefined) {
      continue;
    }
    resurrectUnit(context, unit, entry.healthPercent, unit.instanceId);
  }
}
