/**
 * Deterministic seeded RNG for economy simulation.
 * This module must never call Math.random.
 */

export interface SeededRng {
  readonly seed: string;
  nextUint32(): number;
  nextFloat(): number;
  nextInt(maxExclusive: number): number;
  fork(label: string): SeededRng;
}

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function createSeededRng(seed: string): SeededRng {
  if (seed.length === 0) {
    throw new Error("Seeded RNG requires a non-empty seed.");
  }

  let state = hashSeed(seed) || 1;

  const nextUint32 = (): number => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state;
  };

  return {
    seed,
    nextUint32,
    nextFloat(): number {
      return nextUint32() / 0x1_0000_0000;
    },
    nextInt(maxExclusive: number): number {
      if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
        throw new Error("nextInt requires a positive integer bound.");
      }
      const limit = Math.floor(0x1_0000_0000 / maxExclusive) * maxExclusive;
      let sample = nextUint32();
      while (sample >= limit) {
        sample = nextUint32();
      }
      return sample % maxExclusive;
    },
    fork(label: string): SeededRng {
      return createSeededRng(`${seed}::${label}::${String(nextUint32())}`);
    },
  };
}
