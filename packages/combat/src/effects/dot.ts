import type { UnitInstanceId } from "@cinderwell/protocol";

import { dealDamage } from "../damage/deal-damage.js";
import type { CombatContext } from "../simulation/context.js";
import type { CombatRuntimeUnit, DamageType } from "../simulation/state.js";
import { compareUnitIds } from "../targeting/acquire-target.js";

export interface ApplyDotRequest {
  readonly sourceId: UnitInstanceId;
  readonly target: CombatRuntimeUnit;
  readonly damageType: DamageType;
  readonly damagePerTick: number;
  readonly intervalTicks: number;
  readonly durationTicks: number;
}

export function applyDot(context: CombatContext, request: ApplyDotRequest): void {
  const damagePerTick = Math.max(0, Math.trunc(request.damagePerTick));
  const intervalTicks = Math.max(1, Math.trunc(request.intervalTicks));
  const durationTicks = Math.trunc(request.durationTicks);
  if (!request.target.alive || damagePerTick === 0 || durationTicks <= 0) {
    return;
  }
  context.nextEffectSeq += 1;
  const untilTick = context.tick + durationTicks;
  request.target.dots.push({
    sourceId: request.sourceId,
    damageType: request.damageType,
    damagePerTick,
    intervalTicks,
    nextTick: context.tick + intervalTicks,
    untilTick,
    sequence: context.nextEffectSeq,
  });
  context.events.push({
    type: "dot_applied",
    tick: context.tick,
    sourceId: request.sourceId,
    targetId: request.target.instanceId,
    damageType: request.damageType,
    damagePerTick,
    intervalTicks,
    untilTick,
  });
}

export function tickDots(context: CombatContext): void {
  const units = [...context.units].sort((left, right) =>
    compareUnitIds(left.instanceId, right.instanceId),
  );
  for (const unit of units) {
    if (!unit.alive) {
      unit.dots = [];
      continue;
    }
    const remaining = [];
    const ordered = [...unit.dots].sort((left, right) => left.sequence - right.sequence);
    for (const dot of ordered) {
      if (context.tick >= dot.untilTick) {
        context.events.push({
          type: "dot_expired",
          tick: context.tick,
          targetId: unit.instanceId,
          sourceId: dot.sourceId,
        });
        continue;
      }
      if (context.tick >= dot.nextTick) {
        dealDamage(context, {
          sourceId: dot.sourceId,
          target: unit,
          rawDamage: dot.damagePerTick,
          damageType: dot.damageType,
        });
        context.events.push({
          type: "dot_ticked",
          tick: context.tick,
          sourceId: dot.sourceId,
          targetId: unit.instanceId,
          damageType: dot.damageType,
          rawDamage: dot.damagePerTick,
        });
        dot.nextTick += dot.intervalTicks;
      }
      if (unit.alive && context.tick < dot.untilTick) {
        remaining.push(dot);
      }
    }
    unit.dots = remaining;
  }
}
