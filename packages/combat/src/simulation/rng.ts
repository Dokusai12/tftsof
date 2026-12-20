/**
 * Deterministic seeded RNG for combat. Combat cannot import the engine package,
 * so this is an independent implementation. It must never call Math.random.
 */

export interface CombatSeededRng {
  readonly seed: string;
  nextUint32(): number;
  nextInt(maxExclusive: number): number;
  nextPercent(): number;
}

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function createCombatRng(seed: string): CombatSeededRng {
  if (seed.length === 0) {
    throw new Error("Combat RNG requires a non-empty seed.");
  }

  let state = hashSeed(seed) || 1;

  const nextUint32 = (): number => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state;
  };

  return {
    seed,
    nextUint32,
    nextInt(maxExclusive: number): number {
      if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
        throw new Error("nextInt requires a positive integer bound.");
      }
      return nextUint32() % maxExclusive;
    },
    nextPercent(): number {
      return nextUint32() % 100;
    },
  };
}
