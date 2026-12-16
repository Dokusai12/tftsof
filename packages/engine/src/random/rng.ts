/**
 * Deterministic seeded RNG for authoritative simulation.
 * This module must never call Math.random.
 */

export interface SeededRng {
  readonly seed: string;
  nextUint32(): number;
  nextFloat(): number;
  nextInt(maxExclusive: number): number;
  fork(label: string): SeededRng;
  getState(): number;
}

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createRngFromState(seed: string, initialState: number): SeededRng {
  let state = initialState >>> 0 || 1;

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
      return nextUint32() % maxExclusive;
    },
    fork(label: string): SeededRng {
      return createSeededRng(`${seed}::${label}::${nextUint32()}`);
    },
    getState(): number {
      return state >>> 0;
    },
  };
}

export function createSeededRng(seed: string): SeededRng {
  if (seed.length === 0) {
    throw new Error("Seeded RNG requires a non-empty seed.");
  }

  return createRngFromState(seed, hashSeed(seed) || 1);
}

export function restoreSeededRng(seed: string, state: number): SeededRng {
  if (seed.length === 0) {
    throw new Error("Seeded RNG requires a non-empty seed.");
  }
  if (!Number.isInteger(state) || state < 0) {
    throw new Error("Seeded RNG restore requires a non-negative integer state.");
  }
  return createRngFromState(seed, state);
}

export function shuffleInPlace<T>(items: T[], rng: SeededRng): T[] {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = rng.nextInt(index + 1);
    const current = items[index];
    const swapped = items[swapIndex];
    if (current === undefined || swapped === undefined) {
      throw new Error("Shuffle encountered a sparse array.");
    }
    items[index] = swapped;
    items[swapIndex] = current;
  }
  return items;
}
