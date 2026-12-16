function fnv1a32(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function canonicalise(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((entry) => canonicalise(entry));
  }
  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const keys = Object.keys(record).sort();
    const next: Record<string, unknown> = {};
    for (const key of keys) {
      next[key] = canonicalise(record[key]);
    }
    return next;
  }
  return value;
}

/** Deterministic hex digest of a canonical JSON snapshot. */
export function hashCombatState(value: unknown): string {
  const payload = JSON.stringify(canonicalise(value));
  const first = fnv1a32(payload).toString(16).padStart(8, "0");
  const second = fnv1a32(`cinderwell:${payload}`).toString(16).padStart(8, "0");
  return `${first}${second}`;
}
