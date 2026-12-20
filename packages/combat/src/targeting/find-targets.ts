import { hexDistance } from "../movement/hex-grid.js";
import type { CombatContext } from "../simulation/context.js";
import { isUntargetable, type CombatRuntimeUnit } from "../simulation/state.js";
import type { TargetFilter, TargetSpec } from "../abilities/definitions.js";
import { compareUnitIds } from "./acquire-target.js";

function matchesFilter(
  source: CombatRuntimeUnit,
  candidate: CombatRuntimeUnit,
  filter: TargetFilter,
): boolean {
  if (!candidate.alive) {
    return false;
  }
  switch (filter) {
    case "self":
      return candidate.instanceId === source.instanceId;
    case "allies":
      return candidate.team === source.team && candidate.instanceId !== source.instanceId;
    case "allies_and_self":
      return candidate.team === source.team;
    case "enemies":
      return candidate.team !== source.team;
    default: {
      const exhaustive: never = filter;
      return exhaustive;
    }
  }
}

function inRange(
  source: CombatRuntimeUnit,
  candidate: CombatRuntimeUnit,
  range: number | undefined,
): boolean {
  if (range === undefined) {
    return true;
  }
  return hexDistance(source.hex, candidate.hex) <= range;
}

function sortByDistanceThenId(
  source: CombatRuntimeUnit,
  units: CombatRuntimeUnit[],
): CombatRuntimeUnit[] {
  return [...units].sort((left, right) => {
    const distanceDelta =
      hexDistance(source.hex, left.hex) - hexDistance(source.hex, right.hex);
    if (distanceDelta !== 0) {
      return distanceDelta;
    }
    return compareUnitIds(left.instanceId, right.instanceId);
  });
}

/**
 * Deterministic target query used by abilities. Seeded-random selection consumes
 * the combat RNG and then sorts remaining ties by instanceId.
 */
export function findTargets(
  context: CombatContext,
  source: CombatRuntimeUnit,
  spec: TargetSpec,
): CombatRuntimeUnit[] {
  if (spec.kind === "self") {
    return source.alive ? [source] : [];
  }

  if (spec.kind === "current_target") {
    if (source.targetId === null) {
      return [];
    }
    const current = context.units.find((unit) => unit.instanceId === source.targetId);
    if (
      current === undefined ||
      !current.alive ||
      current.team === source.team ||
      isUntargetable(current, context.tick)
    ) {
      return [];
    }
    return [current];
  }

  const candidates = context.units.filter(
    (candidate) =>
      matchesFilter(source, candidate, spec.filter) &&
      inRange(source, candidate, spec.kind === "all_in_range" ? spec.range : spec.range) &&
      !(spec.filter === "enemies" && isUntargetable(candidate, context.tick)),
  );

  if (spec.kind === "closest") {
    const sorted = sortByDistanceThenId(source, candidates);
    return sorted[0] === undefined ? [] : [sorted[0]];
  }

  if (spec.kind === "all_in_range") {
    const sorted = sortByDistanceThenId(source, candidates);
    if (spec.maxCount === undefined) {
      return sorted;
    }
    return sorted.slice(0, spec.maxCount);
  }

  const sorted = [...candidates].sort((left, right) =>
    compareUnitIds(left.instanceId, right.instanceId),
  );
  if (sorted.length === 0) {
    return [];
  }
  const index = context.rng.nextInt(sorted.length);
  const chosen = sorted[index];
  return chosen === undefined ? [] : [chosen];
}
