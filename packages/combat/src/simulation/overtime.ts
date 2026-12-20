import { OVERTIME } from "./constants.js";
import type { CombatContext } from "./context.js";

export function overtimeStartTick(context: CombatContext): number {
  return context.config?.overtimeStartTick ?? OVERTIME.defaultStartTick.value;
}

export function overtimeStacks(context: CombatContext): number {
  return context.overtimeStacks;
}

function cappedReductionPercent(stacks: number, perStack: number): number {
  return Math.min(OVERTIME.reductionCapPercent.value, stacks * perStack);
}

export function updateOvertime(context: CombatContext): void {
  const startTick = overtimeStartTick(context);
  if (startTick <= 0 || context.tick < startTick) {
    return;
  }
  const elapsed = context.tick - startTick;
  if (elapsed % OVERTIME.intervalTicks.value !== 0) {
    return;
  }
  context.overtimeStacks += 1;
  context.events.push({
    type: "overtime_tick",
    tick: context.tick,
    stacks: context.overtimeStacks,
    damagePercentBonus:
      context.overtimeStacks * OVERTIME.damagePercentPerStack.value,
  });
}

export function scaleOutgoingDamage(context: CombatContext, rawDamage: number): number {
  const raw = Math.max(0, Math.trunc(rawDamage));
  if (context.overtimeStacks <= 0 || raw === 0) {
    return raw;
  }
  const percent = 100 + context.overtimeStacks * OVERTIME.damagePercentPerStack.value;
  return Math.floor((raw * percent) / 100);
}

export function scaleReceivedSupport(context: CombatContext, amount: number): number {
  const value = Math.max(0, Math.trunc(amount));
  if (context.overtimeStacks <= 0 || value === 0) {
    return value;
  }
  const reduction = cappedReductionPercent(
    context.overtimeStacks,
    OVERTIME.supportReductionPercentPerStack.value,
  );
  return Math.floor((value * (100 - reduction)) / 100);
}

export function scaleCrowdControlDuration(
  context: CombatContext,
  durationTicks: number,
): number {
  const duration = Math.max(0, Math.trunc(durationTicks));
  if (context.overtimeStacks <= 0 || duration === 0) {
    return duration;
  }
  const reduction = cappedReductionPercent(
    context.overtimeStacks,
    OVERTIME.crowdControlReductionPercentPerStack.value,
  );
  return Math.max(1, Math.floor((duration * (100 - reduction)) / 100));
}

export function attackIntervalFor(
  context: CombatContext,
  attackIntervalTicks: number,
): number {
  const interval = Math.max(1, Math.trunc(attackIntervalTicks));
  if (context.overtimeStacks <= 0) {
    return interval;
  }
  const percent = 100 + context.overtimeStacks * OVERTIME.attackSpeedPercentPerStack.value;
  return Math.max(1, Math.floor((interval * 100) / percent));
}
