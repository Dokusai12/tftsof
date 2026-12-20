import { hexDistance } from "../movement/hex-grid.js";
import type { CombatContext } from "../simulation/context.js";
import { isUntargetable, type CombatRuntimeUnit, type DamageType } from "../simulation/state.js";
import { compareUnitIds } from "../targeting/acquire-target.js";
import { dealDamage } from "./deal-damage.js";

export interface ChainDamageRequest {
  readonly source: CombatRuntimeUnit;
  readonly firstTarget: CombatRuntimeUnit;
  readonly rawDamage: number;
  readonly damageType: DamageType;
  readonly bounces: number;
  readonly range: number;
  readonly falloffPercent: number;
}

function nextBounceTarget(
  context: CombatContext,
  source: CombatRuntimeUnit,
  from: CombatRuntimeUnit,
  hitIds: ReadonlySet<string>,
  range: number,
): CombatRuntimeUnit | null {
  const candidates = context.units.filter(
    (candidate) =>
      candidate.alive &&
      candidate.team !== source.team &&
      !hitIds.has(candidate.instanceId) &&
      !isUntargetable(candidate, context.tick) &&
      hexDistance(from.hex, candidate.hex) <= range,
  );
  candidates.sort((left, right) => {
    const distanceDelta =
      hexDistance(from.hex, left.hex) - hexDistance(from.hex, right.hex);
    if (distanceDelta !== 0) {
      return distanceDelta;
    }
    return compareUnitIds(left.instanceId, right.instanceId);
  });
  return candidates[0] ?? null;
}

export function chainDamage(context: CombatContext, request: ChainDamageRequest): void {
  const bounces = Math.max(0, Math.trunc(request.bounces));
  const range = Math.max(0, Math.trunc(request.range));
  const falloff = Math.max(0, Math.trunc(request.falloffPercent));
  let current: CombatRuntimeUnit | null = request.firstTarget;
  let damage = Math.max(0, Math.trunc(request.rawDamage));
  const hitIds = new Set<string>();
  let hop = 0;

  while (current !== null && hop <= bounces && damage > 0) {
    hitIds.add(current.instanceId);
    context.events.push({
      type: "chain_hop",
      tick: context.tick,
      sourceId: request.source.instanceId,
      targetId: current.instanceId,
      hop,
      rawDamage: damage,
    });
    dealDamage(context, {
      sourceId: request.source.instanceId,
      target: current,
      rawDamage: damage,
      damageType: request.damageType,
    });
    hop += 1;
    damage = Math.floor((damage * falloff) / 100);
    current = nextBounceTarget(context, request.source, current, hitIds, range);
  }
}
