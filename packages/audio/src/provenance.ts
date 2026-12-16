import { AUDIO_CUES, CUE_BUS, type AudioCueId } from "./cues.js";
import { generateSound, hashGeneratedSamples, SAMPLE_RATE } from "./generate.js";
import type { AudioBus } from "./volume.js";

export interface AudioProvenanceRecord {
  readonly id: AudioCueId;
  readonly bus: AudioBus;
  readonly kind: "procedural-pcm";
  readonly license: "original-work-cinderwell";
  readonly source: "generated-in-package";
  readonly generator: "packages/audio/src/generate.ts";
  readonly sampleRate: number;
  readonly durationMs: number;
  readonly loop: boolean;
  readonly contentHash: string;
  readonly notes: string;
}

const NOTES: Readonly<Record<AudioCueId, string>> = {
  shop_refresh: "Original metallic tick-and-rise for shop rerolls. Not sampled from any commercial game.",
  buy: "Original two-tone purchase chime generated from sine oscillators.",
  sell: "Original descending sale chime generated from sine oscillators.",
  combat_start: "Original drum-and-swell combat sting generated from oscillators and seeded noise.",
  attack: "Original short attack whoosh generated from a sweep and seeded noise.",
  ability: "Original harmonic ability shimmer generated from layered oscillators.",
  hit: "Original low impact thud generated from a sine body and seeded noise.",
  victory: "Original rising Cinderwell victory arpeggio generated from oscillators.",
  defeat: "Original descending defeat cadence generated from oscillators.",
  music_loop: "Original looping pad and pulse bed generated from additive tones.",
  ambience_loop: "Original looping well-wind and crackle bed generated from seeded noise and tones.",
};

export function buildAudioProvenance(): readonly AudioProvenanceRecord[] {
  return AUDIO_CUES.map((id) => {
    const sound = generateSound(id);
    return {
      id,
      bus: CUE_BUS[id],
      kind: "procedural-pcm",
      license: "original-work-cinderwell",
      source: "generated-in-package",
      generator: "packages/audio/src/generate.ts",
      sampleRate: SAMPLE_RATE,
      durationMs: sound.durationMs,
      loop: sound.loop,
      contentHash: hashGeneratedSamples(sound.samples),
      notes: NOTES[id],
    };
  });
}

export const AUDIO_PROVENANCE: readonly AudioProvenanceRecord[] = buildAudioProvenance();
