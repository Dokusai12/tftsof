import { ARMOR_MITIGATION } from "../simulation/constants.js";

export interface PhysicalDamageRequest {
  readonly rawDamage: number;
  readonly armor: number;
}

export interface PhysicalDamageResult {
  readonly rawDamage: number;
  readonly armor: number;
  readonly mitigatedDamage: number;
  readonly formulaStatus: typeof ARMOR_MITIGATION.numerator.status;
}

/**
 * Placeholder armor mitigation. Labelled assumption; not a frozen Set 19 formula.
 */
export function mitigatePhysicalDamage(
  request: PhysicalDamageRequest,
): PhysicalDamageResult {
  const rawDamage = Math.max(0, Math.trunc(request.rawDamage));
  const armor = Math.trunc(request.armor);
  if (rawDamage === 0) {
    return {
      rawDamage,
      armor,
      mitigatedDamage: 0,
      formulaStatus: ARMOR_MITIGATION.numerator.status,
    };
  }

  const effectiveArmor = Math.max(0, armor);
  const mitigatedDamage = Math.max(
    ARMOR_MITIGATION.minimumDamageWhenRawPositive.value,
    Math.floor(
      (rawDamage * ARMOR_MITIGATION.numerator.value) /
        (ARMOR_MITIGATION.numerator.value + effectiveArmor),
    ),
  );

  return {
    rawDamage,
    armor,
    mitigatedDamage,
    formulaStatus: ARMOR_MITIGATION.numerator.status,
  };
}
