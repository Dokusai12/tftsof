import { MAGIC_RESIST_MITIGATION } from "../simulation/constants.js";

export interface MagicDamageRequest {
  readonly rawDamage: number;
  readonly magicResist: number;
}

export interface MagicDamageResult {
  readonly rawDamage: number;
  readonly magicResist: number;
  readonly mitigatedDamage: number;
  readonly formulaStatus: typeof MAGIC_RESIST_MITIGATION.numerator.status;
}

/**
 * Placeholder magic-resist mitigation. Labelled assumption; not a frozen Set 19 formula.
 */
export function mitigateMagicDamage(request: MagicDamageRequest): MagicDamageResult {
  const rawDamage = Math.max(0, Math.trunc(request.rawDamage));
  const magicResist = Math.trunc(request.magicResist);
  if (rawDamage === 0) {
    return {
      rawDamage,
      magicResist,
      mitigatedDamage: 0,
      formulaStatus: MAGIC_RESIST_MITIGATION.numerator.status,
    };
  }

  const effectiveResist = Math.max(0, magicResist);
  const mitigatedDamage = Math.max(
    MAGIC_RESIST_MITIGATION.minimumDamageWhenRawPositive.value,
    Math.floor(
      (rawDamage * MAGIC_RESIST_MITIGATION.numerator.value) /
        (MAGIC_RESIST_MITIGATION.numerator.value + effectiveResist),
    ),
  );

  return {
    rawDamage,
    magicResist,
    mitigatedDamage,
    formulaStatus: MAGIC_RESIST_MITIGATION.numerator.status,
  };
}
