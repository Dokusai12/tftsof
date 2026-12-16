import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import {
  AUDIO_CUES,
  AUDIO_PROVENANCE,
  GAMEPLAY_AUDIO_CUES,
  generateSound,
  hashGeneratedSamples,
} from "../src/index.js";

describe("generated catalog and provenance", () => {
  it("covers every required gameplay cue with non-silent generated PCM", () => {
    expect(GAMEPLAY_AUDIO_CUES).toEqual([
      "shop_refresh",
      "buy",
      "sell",
      "combat_start",
      "attack",
      "ability",
      "hit",
      "victory",
      "defeat",
    ]);

    for (const cue of AUDIO_CUES) {
      const sound = generateSound(cue);
      expect(sound.samples.length).toBeGreaterThan(16);
      const peak = sound.samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
      expect(peak).toBeGreaterThan(0.05);
      expect(peak).toBeLessThanOrEqual(0.87);
    }
  });

  it("records original generated provenance for every cue", () => {
    expect(AUDIO_PROVENANCE).toHaveLength(AUDIO_CUES.length);
    for (const record of AUDIO_PROVENANCE) {
      expect(record.license).toBe("original-work-cinderwell");
      expect(record.source).toBe("generated-in-package");
      expect(record.kind).toBe("procedural-pcm");
      expect(record.contentHash).toBe(hashGeneratedSamples(generateSound(record.id).samples));
    }
  });

  it("matches the package provenance registry", () => {
    const registryPath = resolve(import.meta.dirname, "../provenance.json");
    const registry = JSON.parse(readFileSync(registryPath, "utf8")) as {
      entries: Array<{ id: string; contentHash: string; license: string }>;
    };
    expect(registry.entries.map((entry) => entry.id)).toEqual(AUDIO_PROVENANCE.map((entry) => entry.id));
    expect(registry.entries.map((entry) => entry.contentHash)).toEqual(
      AUDIO_PROVENANCE.map((entry) => entry.contentHash),
    );
    expect(registry.entries.every((entry) => entry.license === "original-work-cinderwell")).toBe(true);
  });
});
