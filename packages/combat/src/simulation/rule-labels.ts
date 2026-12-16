/**
 * Verification labels for combat numbers.
 *
 * Source of truth for the reference freeze is docs/MECHANICS.md (project store
 * copy: mechanics.md). Cinderwell numbers that are not frozen stay labelled.
 */

export const VERIFICATION_STATUSES = [
  "verified",
  "partially_verified",
  "unverified",
  "assumption",
] as const;

export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export interface LabelledCombatRule<T> {
  readonly value: T;
  readonly status: VerificationStatus;
  readonly source: string;
  readonly notes: string;
}
