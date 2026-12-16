export const VERIFICATION_STATUSES = [
  "verified",
  "partially_verified",
  "unverified",
  "assumption",
  "unavailable",
] as const;

export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export interface LabelledValue<T> {
  readonly value: T;
  readonly status: VerificationStatus;
  readonly source: string;
  readonly patch: string;
  readonly notes: string;
}

export function labelled<T>(
  value: T,
  status: VerificationStatus,
  source: string,
  patch: string,
  notes: string,
): LabelledValue<T> {
  return { value, status, source, patch, notes };
}
