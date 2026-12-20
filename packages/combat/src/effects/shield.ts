import type { UnitInstanceId } from "@cinderwell/protocol";

import type { CombatContext } from "../simulation/context.js";
import { scaleReceivedSupport } from "../simulation/overtime.js";
import { shieldTotal, type CombatRuntimeUnit } from "../simulation/state.js";

export interface ShieldRequest {
  readonly sourceId: UnitInstanceId;
  readonly target: CombatRuntimeUnit;
  readonly amount: number;
  readonly durationTicks?: number | undefined;
}

export interface AbsorbResult {
  readonly absorbed: number;
  readonly remainingDamage: number;
}

export function applyShield(context: CombatContext, request: ShieldRequest): number {
  const amount = scaleReceivedSupport(
    context,
    Math.max(0, Math.trunc(request.amount)),
  );
  if (!request.target.alive || amount === 0) {
    return 0;
  }
  context.nextEffectSeq += 1;
  const expiresAtTick =
    request.durationTicks === undefined
      ? null
      : context.tick + request.durationTicks;
  request.target.shields.push({
    amount,
    sourceId: request.sourceId,
    appliedTick: context.tick,
    sequence: context.nextEffectSeq,
    expiresAtTick,
  });
  context.events.push({
    type: "shield_applied",
    tick: context.tick,
    sourceId: request.sourceId,
    targetId: request.target.instanceId,
    amount,
    remainingShield: shieldTotal(request.target),
    expiresAtTick,
  });
  return amount;
}

export function absorbWithShields(
  context: CombatContext,
  target: CombatRuntimeUnit,
  incoming: number,
): AbsorbResult {
  let remainingDamage = Math.max(0, Math.trunc(incoming));
  let absorbed = 0;
  const ordered = [...target.shields].sort((left, right) => {
    if (left.appliedTick !== right.appliedTick) {
      return left.appliedTick - right.appliedTick;
    }
    return left.sequence - right.sequence;
  });

  for (const shield of ordered) {
    if (remainingDamage === 0) {
      break;
    }
    const taken = Math.min(shield.amount, remainingDamage);
    shield.amount -= taken;
    remainingDamage -= taken;
    absorbed += taken;
  }

  target.shields = target.shields.filter((shield) => shield.amount > 0);

  if (absorbed > 0) {
    context.events.push({
      type: "shield_absorbed",
      tick: context.tick,
      targetId: target.instanceId,
      absorbed,
      remainingShield: shieldTotal(target),
      remainingDamage,
    });
  }

  return { absorbed, remainingDamage };
}

export function expireShields(context: CombatContext): void {
  for (const unit of context.units) {
    if (!unit.alive) {
      unit.shields = [];
      continue;
    }
    const before = unit.shields.length;
    unit.shields = unit.shields.filter(
      (shield) => shield.expiresAtTick === null || context.tick < shield.expiresAtTick,
    );
    if (unit.shields.length !== before) {
      context.events.push({
        type: "shield_expired",
        tick: context.tick,
        targetId: unit.instanceId,
        remainingShield: shieldTotal(unit),
      });
    }
  }
}
