import { describe, expect, it } from "vitest";

import {
  clampVolume,
  createAudioController,
  createAudioMix,
  createDefaultAudioMix,
  setBusVolume,
} from "../src/index.js";

describe("volume clamping", () => {
  it("keeps in-range volumes unchanged", () => {
    expect(clampVolume(0)).toBe(0);
    expect(clampVolume(0.35)).toBe(0.35);
    expect(clampVolume(1)).toBe(1);
  });

  it("clamps volumes below 0 and above 1", () => {
    expect(clampVolume(-0.2)).toBe(0);
    expect(clampVolume(-12)).toBe(0);
    expect(clampVolume(1.01)).toBe(1);
    expect(clampVolume(8)).toBe(1);
  });

  it("treats non-finite volumes as silence", () => {
    expect(clampVolume(Number.NaN)).toBe(0);
    expect(clampVolume(Number.POSITIVE_INFINITY)).toBe(0);
    expect(clampVolume(Number.NEGATIVE_INFINITY)).toBe(0);
  });

  it("clamps mix defaults and per-bus updates", () => {
    expect(createDefaultAudioMix().volumes).toEqual({
      music: 1,
      ambience: 1,
      interface: 1,
      combat: 1,
    });

    const mix = createAudioMix({
      music: 1.8,
      ambience: -1,
      interface: 0.4,
      combat: Number.NaN,
    });
    expect(mix.volumes).toEqual({
      music: 1,
      ambience: 0,
      interface: 0.4,
      combat: 0,
    });

    expect(setBusVolume(mix, "combat", 2).volumes.combat).toBe(1);
    expect(setBusVolume(mix, "music", -4).volumes.music).toBe(0);
  });

  it("clamps controller volume controls for every bus", () => {
    const audio = createAudioController();
    expect(audio.setVolume("music", 4)).toBe(1);
    expect(audio.setVolume("ambience", -3)).toBe(0);
    expect(audio.setVolume("interface", 0.25)).toBe(0.25);
    expect(audio.setVolume("combat", Number.POSITIVE_INFINITY)).toBe(0);
    expect(audio.getMix().volumes).toEqual({
      music: 1,
      ambience: 0,
      interface: 0.25,
      combat: 0,
    });
    audio.dispose();
  });
});
