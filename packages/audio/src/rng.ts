/** Deterministic 32-bit LCG used only for sound synthesis. Not for simulation. */
export function createSynthRng(seed: number): () => number {
  let state = seed >>> 0;
  if (state === 0) {
    state = 0x9e3779b9;
  }
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

export function synthNoise(rng: () => number): number {
  return rng() * 2 - 1;
}
