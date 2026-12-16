import type { UnitInstanceId } from "@cinderwell/protocol";

import { grantMana } from "../abilities/mana.js";
import { absorbWithShields } from "../effects/shield.js";
import { findUnit, recordDamage, type CombatContext } from "../simulation/context.js";
import type { CombatRuntimeUnit, DamageType } from "../simulation/state.js";
import { mitigateMagicDamage } from "./magic.js";
import { mitigatePhysicalDamage } from "./physical.js";
import { mitigateTrueDamage } from "./true-damage.js";

export interface DealDamageRequest {
  readonly sourceId: UnitInstanceId;
  readonly target: CombatRuntimeUnit;
  readonly rawDamage: number;
  readonly damageType: DamageType;
}

export interface DealDamageResult {
  readonly rawDamage: number;
  readonly mitigatedDamage: number;
  readonly shieldAbsorbed: number;
  readonly healthDamage: number;
  readonly remainingHealth: number;
  readonly killed: boolean;
}

function mitigate(
  rawDamage: number,
  damageType: DamageType,
  target: CombatRuntimeUnit,
): {
  mitigatedDamage: number;
  armor: number;
  magicResist: number;
  formulaStatus: "assumption";
} {
  if (damageType === "physical") {
    const result = mitigatePhysicalDamage({ rawDamage, armor: target.armor });
    return {
      mitigatedDamage: result.mitigatedDamage,
      armor: result.armor,
      magicResist: target.magicResist,
      formulaStatus: result.formulaStatus,
    };
  }
  if (damageType === "magic") {
    const result = mitigateMagicDamage({
      rawDamage,
      magicResist: target.magicResist,
    });
    return {
      mitigatedDamage: result.mitigatedDamage,
      armor: target.armor,
      magicResist: result.magicResist,
      formulaStatus: result.formulaStatus,
    };
  }
  const result = mitigateTrueDamage({ rawDamage });
  return {
    mitigatedDamage: result.mitigatedDamage,
    armor: target.armor,
    magicResist: target.magicResist,
    formulaStatus: result.formulaStatus,
  };
}

export function dealDamage(
  context: CombatContext,
  request: DealDamageRequest,
): DealDamageResult {
  const rawDamage = Math.max(0, Math.trunc(request.rawDamage));
  if (!request.target.alive) {
    return {
      rawDamage,
      mitigatedDamage: 0,
      shieldAbsorbed: 0,
      healthDamage: 0,
      remainingHealth: request.target.health,
      killed: false,
    };
  }

  const mitigation = mitigate(rawDamage, request.damageType, request.target);
  const absorbed = absorbWithShields(
    context,
    request.target,
    mitigation.mitigatedDamage,
  );
  const healthDamage = absorbed.remainingDamage;
  request.target.health -= healthDamage;
  recordDamage(context, request.sourceId, healthDamage);

  if (healthDamage > 0) {
    grantMana(context, request.target, request.target.manaPerDamageTaken, "damage_taken");
  }

  const remainingHealth = Math.max(0, request.target.health);
  context.events.push({
    type: "damage_applied",
    tick: context.tick,
    sourceId: request.sourceId,
    targetId: request.target.instanceId,
    rawDamage,
    armor: mitigation.armor,
    magicResist: mitigation.magicResist,
    mitigatedDamage: mitigation.mitigatedDamage,
    shieldAbsorbed: absorbed.absorbed,
    healthDamage,
    remainingHealth,
    damageType: request.damageType,
    formulaStatus: mitigation.formulaStatus,
  });

  let killed = false;
  if (request.target.health <= 0) {
    request.target.health = 0;
    request.target.alive = false;
    request.target.targetId = null;
    request.target.shields = [];
    request.target.statuses = [];
    killed = true;
    context.events.push({
      type: "unit_died",
      tick: context.tick,
      unitId: request.target.instanceId,
      killerId: request.sourceId,
    });
  }

  return {
    rawDamage,
    mitigatedDamage: mitigation.mitigatedDamage,
    shieldAbsorbed: absorbed.absorbed,
    healthDamage,
    remainingHealth,
    killed,
  };
}

export function dealDamageToId(
  context: CombatContext,
  sourceId: UnitInstanceId,
  targetId: UnitInstanceId,
  rawDamage: number,
  damageType: DamageType,
): DealDamageResult | null {
  const target = findUnit(context, targetId);
  if (target === undefined) {
    return null;
  }
  return dealDamage(context, { sourceId, target, rawDamage, damageType });
}
