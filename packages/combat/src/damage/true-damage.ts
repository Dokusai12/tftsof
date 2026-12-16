export interface TrueDamageRequest {
  readonly rawDamage: number;
}

export interface TrueDamageResult {
  readonly rawDamage: number;
  readonly mitigatedDamage: number;
  readonly formulaStatus: "assumption";
}

/** True damage ignores armor and magic resist. Labelled assumption. */
export function mitigateTrueDamage(request: TrueDamageRequest): TrueDamageResult {
  const rawDamage = Math.max(0, Math.trunc(request.rawDamage));
  return {
    rawDamage,
    mitigatedDamage: rawDamage,
    formulaStatus: "assumption",
  };
}
