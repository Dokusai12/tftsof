import { describe, expect, it } from "vitest";

import {
  CombatOverlapLimiter,
  clampMaxCombatSounds,
  createAudioController,
  DEFAULT_MAX_COMBAT_SOUNDS,
} from "../src/index.js";

describe("combat overlap cap", () => {
  it("clamps the configured combat voice cap", () => {
    expect(clampMaxCombatSounds(Number.NaN)).toBe(DEFAULT_MAX_COMBAT_SOUNDS);
    expect(clampMaxCombatSounds(0)).toBe(1);
    expect(clampMaxCombatSounds(3.9)).toBe(3);
    expect(clampMaxCombatSounds(100)).toBe(32);
  });

  it("drops combat sounds once the limiter is full", () => {
    const limiter = new CombatOverlapLimiter(2);
    expect(limiter.tryStart(0, 100)).toBe(1);
    expect(limiter.tryStart(0, 100)).toBe(2);
    expect(limiter.tryStart(0, 100)).toBeNull();
    expect(limiter.activeCount(0)).toBe(2);
    expect(limiter.activeCount(100)).toBe(0);
    expect(limiter.tryStart(100, 50)).toBe(3);
  });

  it("enforces the overlap cap on combat cues and ignores interface cues", () => {
    let now = 0;
    const audio = createAudioController({
      maxCombatSounds: 2,
      now: () => now,
    });

    expect(audio.play("attack")).toEqual({ played: true, cue: "attack", bus: "combat" });
    expect(audio.play("hit")).toEqual({ played: true, cue: "hit", bus: "combat" });
    expect(audio.getActiveCombatSoundCount()).toBe(2);
    expect(audio.play("ability")).toEqual({
      played: false,
      cue: "ability",
      reason: "combat_overlap_cap",
    });
    expect(audio.play("combat_start")).toEqual({
      played: false,
      cue: "combat_start",
      reason: "combat_overlap_cap",
    });
    expect(audio.play("buy")).toEqual({ played: true, cue: "buy", bus: "interface" });
    expect(audio.getActiveCombatSoundCount()).toBe(2);

    now = 10_000;
    expect(audio.getActiveCombatSoundCount()).toBe(0);
    expect(audio.play("hit")).toEqual({ played: true, cue: "hit", bus: "combat" });
    audio.dispose();
  });
});
