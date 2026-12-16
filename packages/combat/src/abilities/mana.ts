import type { CombatContext } from "../simulation/context.js";
import { isManaLocked, type CombatRuntimeUnit } from "../simulation/state.js";

export function grantMana(
  context: CombatContext,
  unit: CombatRuntimeUnit,
  amount: number,
  reason: "attack" | "damage_taken",
): void {
  if (!unit.alive || unit.maxMana <= 0 || amount <= 0) {
    return;
  }
  if (isManaLocked(unit, context.tick)) {
    return;
  }
  const previous = unit.mana;
  unit.mana = Math.min(unit.maxMana, unit.mana + Math.trunc(amount));
  const gained = unit.mana - previous;
  if (gained <= 0) {
    return;
  }
  context.events.push({
    type: "mana_gained",
    tick: context.tick,
    unitId: unit.instanceId,
    amount: gained,
    remainingMana: unit.mana,
    reason,
  });
}

export function spendManaForCast(context: CombatContext, unit: CombatRuntimeUnit): void {
  unit.mana = 0;
  unit.manaLockUntilTick = context.tick + unit.manaLockTicks;
  context.events.push({
    type: "mana_locked",
    tick: context.tick,
    unitId: unit.instanceId,
    untilTick: unit.manaLockUntilTick,
  });
}

export function canCast(unit: CombatRuntimeUnit, tick: number): boolean {
  return (
    unit.alive &&
    unit.maxMana > 0 &&
    unit.mana >= unit.maxMana &&
    !isManaLocked(unit, tick) &&
    unit.abilityHandlerId !== "none"
  );
}
