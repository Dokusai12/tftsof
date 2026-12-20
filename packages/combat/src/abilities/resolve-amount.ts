import type { AmountSource } from "./definitions.js";
import type { CombatRuntimeUnit } from "../simulation/state.js";

export function resolveAmount(
  source: CombatRuntimeUnit,
  amount: number,
  amountFrom: AmountSource,
): number {
  const flat = Math.max(0, Math.trunc(amount));
  if (amountFrom === "flat") {
    return flat;
  }
  if (amountFrom === "abilityPower") {
    return Math.max(0, source.abilityPower + flat);
  }
  return Math.max(0, source.attackDamage + flat);
}
