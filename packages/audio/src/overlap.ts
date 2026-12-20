export const DEFAULT_MAX_COMBAT_SOUNDS = 8;
export const MIN_MAX_COMBAT_SOUNDS = 1;
export const MAX_COMBAT_SOUNDS_LIMIT = 32;

export function clampMaxCombatSounds(value: number): number {
  if (!Number.isFinite(value)) {
    return DEFAULT_MAX_COMBAT_SOUNDS;
  }
  const rounded = Math.trunc(value);
  if (rounded < MIN_MAX_COMBAT_SOUNDS) {
    return MIN_MAX_COMBAT_SOUNDS;
  }
  if (rounded > MAX_COMBAT_SOUNDS_LIMIT) {
    return MAX_COMBAT_SOUNDS_LIMIT;
  }
  return rounded;
}

interface CombatVoice {
  readonly id: number;
  readonly endsAtMs: number;
}

/**
 * Tracks in-flight combat one-shots. When the cap is reached, a new combat
 * sound is dropped rather than stacked, so large fights stay readable.
 */
export class CombatOverlapLimiter {
  readonly maxConcurrent: number;
  private nextId = 1;
  private voices: CombatVoice[] = [];

  constructor(maxConcurrent: number = DEFAULT_MAX_COMBAT_SOUNDS) {
    this.maxConcurrent = clampMaxCombatSounds(maxConcurrent);
  }

  activeCount(nowMs: number): number {
    this.prune(nowMs);
    return this.voices.length;
  }

  tryStart(nowMs: number, durationMs: number): number | null {
    this.prune(nowMs);
    if (this.voices.length >= this.maxConcurrent) {
      return null;
    }
    const id = this.nextId;
    this.nextId += 1;
    const safeDuration = Number.isFinite(durationMs) && durationMs > 0 ? durationMs : 1;
    this.voices.push({ id, endsAtMs: nowMs + safeDuration });
    return id;
  }

  stopAll(): void {
    this.voices = [];
  }

  private prune(nowMs: number): void {
    this.voices = this.voices.filter((voice) => voice.endsAtMs > nowMs);
  }
}
