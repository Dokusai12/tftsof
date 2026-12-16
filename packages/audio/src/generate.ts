import type { AudioCueId } from "./cues.js";
import { AUDIO_CUES } from "./cues.js";
import { createSynthRng, synthNoise } from "./rng.js";

export const SAMPLE_RATE = 22_050;

export interface GeneratedSound {
  readonly id: AudioCueId;
  readonly sampleRate: number;
  readonly samples: Float32Array;
  readonly durationMs: number;
  readonly loop: boolean;
}

const CUE_SEEDS: Readonly<Record<AudioCueId, number>> = {
  shop_refresh: 0xc1d3_4e11,
  buy: 0xb07c_0e11,
  sell: 0x5e11_c0de,
  combat_start: 0xc0b4_a701,
  attack: 0xa77a_c001,
  ability: 0xab11_17e1,
  hit: 0x4170_0001,
  victory: 0x71c7_0e11,
  defeat: 0xdef3_a701,
  music_loop: 0xc10d_e4e1,
  ambience_loop: 0xa3b1_e0ce,
};

function allocate(durationMs: number): Float32Array {
  const length = Math.max(1, Math.round((durationMs / 1000) * SAMPLE_RATE));
  return new Float32Array(length);
}

function envelope(t: number, duration: number, attack: number, release: number): number {
  if (t < 0 || t > duration) {
    return 0;
  }
  const attackGain = attack <= 0 ? 1 : Math.min(1, t / attack);
  const releaseStart = Math.max(0, duration - release);
  const releaseGain = t < releaseStart ? 1 : Math.max(0, 1 - (t - releaseStart) / Math.max(release, 1e-6));
  return attackGain * releaseGain;
}

function mixTone(
  dest: Float32Array,
  startSec: number,
  durationSec: number,
  freq: number,
  amp: number,
  wave: "sine" | "triangle" | "square",
  attack = 0.008,
  release = 0.04,
): void {
  const start = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const end = Math.min(dest.length, Math.ceil((startSec + durationSec) * SAMPLE_RATE));
  for (let i = start; i < end; i += 1) {
    const t = (i - start) / SAMPLE_RATE;
    const phase = (freq * t) % 1;
    let sample = 0;
    if (wave === "sine") {
      sample = Math.sin(2 * Math.PI * freq * t);
    } else if (wave === "triangle") {
      sample = 1 - 4 * Math.abs(phase - 0.5);
    } else {
      sample = phase < 0.5 ? 1 : -1;
    }
    dest[i] = (dest[i] ?? 0) + sample * amp * envelope(t, durationSec, attack, release);
  }
}

function mixNoiseBurst(
  dest: Float32Array,
  startSec: number,
  durationSec: number,
  amp: number,
  rng: () => number,
  attack = 0.002,
  release = 0.05,
  highpass = 0,
): void {
  const start = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const end = Math.min(dest.length, Math.ceil((startSec + durationSec) * SAMPLE_RATE));
  let prev = 0;
  for (let i = start; i < end; i += 1) {
    const t = (i - start) / SAMPLE_RATE;
    const raw = synthNoise(rng);
    const filtered = highpass > 0 ? raw - prev * highpass : raw;
    prev = raw;
    dest[i] = (dest[i] ?? 0) + filtered * amp * envelope(t, durationSec, attack, release);
  }
}

function mixSweep(
  dest: Float32Array,
  startSec: number,
  durationSec: number,
  freqStart: number,
  freqEnd: number,
  amp: number,
  attack = 0.01,
  release = 0.08,
): void {
  const start = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const end = Math.min(dest.length, Math.ceil((startSec + durationSec) * SAMPLE_RATE));
  let phase = 0;
  for (let i = start; i < end; i += 1) {
    const t = (i - start) / SAMPLE_RATE;
    const u = durationSec <= 0 ? 0 : t / durationSec;
    const freq = freqStart + (freqEnd - freqStart) * u;
    phase += freq / SAMPLE_RATE;
    dest[i] =
      (dest[i] ?? 0) + Math.sin(2 * Math.PI * phase) * amp * envelope(t, durationSec, attack, release);
  }
}

function normalize(samples: Float32Array, peak = 0.86): void {
  let max = 0;
  for (const sample of samples) {
    const abs = Math.abs(sample);
    if (abs > max) {
      max = abs;
    }
  }
  if (max <= peak || max === 0) {
    return;
  }
  const scale = peak / max;
  for (let i = 0; i < samples.length; i += 1) {
    samples[i] = (samples[i] ?? 0) * scale;
  }
}

function fadeLoopEdges(samples: Float32Array, fadeMs = 40): void {
  const fade = Math.min(samples.length, Math.round((fadeMs / 1000) * SAMPLE_RATE));
  for (let i = 0; i < fade; i += 1) {
    const gain = i / fade;
    samples[i] = (samples[i] ?? 0) * gain;
    const tail = samples.length - 1 - i;
    samples[tail] = (samples[tail] ?? 0) * gain;
  }
}

function generateShopRefresh(rng: () => number): Float32Array {
  const samples = allocate(280);
  mixNoiseBurst(samples, 0, 0.09, 0.18, rng, 0.001, 0.05, 0.4);
  mixTone(samples, 0.02, 0.12, 784, 0.22, "triangle");
  mixTone(samples, 0.08, 0.14, 988, 0.2, "triangle");
  mixTone(samples, 0.14, 0.12, 1174, 0.18, "sine");
  mixSweep(samples, 0.04, 0.22, 420, 1260, 0.12);
  return samples;
}

function generateBuy(): Float32Array {
  const samples = allocate(170);
  mixTone(samples, 0, 0.07, 988, 0.28, "sine", 0.002, 0.03);
  mixTone(samples, 0.055, 0.11, 1318, 0.26, "sine", 0.002, 0.06);
  mixTone(samples, 0.055, 0.11, 1975, 0.08, "triangle", 0.002, 0.06);
  return samples;
}

function generateSell(): Float32Array {
  const samples = allocate(190);
  mixTone(samples, 0, 0.08, 1174, 0.24, "sine", 0.002, 0.03);
  mixTone(samples, 0.06, 0.12, 784, 0.26, "sine", 0.002, 0.07);
  mixTone(samples, 0.06, 0.12, 392, 0.1, "triangle", 0.002, 0.07);
  return samples;
}

function generateCombatStart(rng: () => number): Float32Array {
  const samples = allocate(720);
  mixTone(samples, 0, 0.18, 90, 0.45, "sine", 0.002, 0.12);
  mixNoiseBurst(samples, 0, 0.08, 0.22, rng, 0.001, 0.05, 0.2);
  mixTone(samples, 0.12, 0.28, 196, 0.22, "triangle", 0.01, 0.12);
  mixSweep(samples, 0.18, 0.48, 220, 440, 0.16, 0.04, 0.18);
  mixTone(samples, 0.36, 0.32, 330, 0.18, "sine", 0.02, 0.16);
  return samples;
}

function generateAttack(rng: () => number): Float32Array {
  const samples = allocate(95);
  mixNoiseBurst(samples, 0, 0.05, 0.32, rng, 0.001, 0.03, 0.55);
  mixSweep(samples, 0, 0.08, 680, 220, 0.22, 0.001, 0.04);
  return samples;
}

function generateAbility(): Float32Array {
  const samples = allocate(340);
  mixTone(samples, 0, 0.22, 523, 0.18, "sine", 0.01, 0.1);
  mixTone(samples, 0.04, 0.24, 659, 0.16, "sine", 0.01, 0.1);
  mixTone(samples, 0.08, 0.24, 784, 0.14, "triangle", 0.01, 0.12);
  mixSweep(samples, 0.02, 0.3, 880, 1480, 0.12, 0.02, 0.12);
  return samples;
}

function generateHit(rng: () => number): Float32Array {
  const samples = allocate(120);
  mixTone(samples, 0, 0.09, 78, 0.42, "sine", 0.001, 0.06);
  mixNoiseBurst(samples, 0, 0.04, 0.28, rng, 0.001, 0.025, 0.15);
  mixTone(samples, 0.01, 0.06, 160, 0.16, "square", 0.001, 0.03);
  return samples;
}

function generateVictory(): Float32Array {
  const samples = allocate(920);
  const notes = [523, 659, 784, 1046];
  notes.forEach((freq, index) => {
    mixTone(samples, index * 0.14, 0.28, freq, 0.22, "sine", 0.01, 0.12);
    mixTone(samples, index * 0.14, 0.28, freq * 2, 0.06, "triangle", 0.01, 0.12);
  });
  mixTone(samples, 0.56, 0.34, 784, 0.16, "sine", 0.02, 0.18);
  mixTone(samples, 0.56, 0.34, 1046, 0.14, "sine", 0.02, 0.18);
  return samples;
}

function generateDefeat(): Float32Array {
  const samples = allocate(860);
  mixTone(samples, 0, 0.28, 392, 0.22, "sine", 0.02, 0.12);
  mixTone(samples, 0.22, 0.28, 311, 0.22, "sine", 0.02, 0.12);
  mixTone(samples, 0.44, 0.38, 247, 0.24, "triangle", 0.02, 0.18);
  mixSweep(samples, 0.2, 0.6, 330, 110, 0.1, 0.04, 0.22);
  return samples;
}

function generateMusicLoop(): Float32Array {
  const samples = allocate(8000);
  const chords = [
    [146.8, 174.6, 220.0],
    [130.8, 164.8, 196.0],
    [110.0, 146.8, 174.6],
    [123.5, 155.6, 196.0],
  ];
  chords.forEach((chord, index) => {
    const start = index * 2;
    for (const freq of chord) {
      mixTone(samples, start, 2.05, freq, 0.09, "sine", 0.18, 0.28);
      mixTone(samples, start, 2.05, freq * 2, 0.03, "triangle", 0.2, 0.3);
    }
  });
  for (let beat = 0; beat < 16; beat += 1) {
    mixTone(samples, beat * 0.5, 0.18, beat % 4 === 0 ? 73.4 : 98.0, 0.05, "sine", 0.01, 0.1);
  }
  fadeLoopEdges(samples, 60);
  return samples;
}

function generateAmbienceLoop(rng: () => number): Float32Array {
  const samples = allocate(6000);
  mixNoiseBurst(samples, 0, 6, 0.08, rng, 0.4, 0.4, 0.85);
  for (let i = 0; i < samples.length; i += 1) {
    const t = i / SAMPLE_RATE;
    const rumble = Math.sin(2 * Math.PI * 48 * t) * 0.04;
    const well = Math.sin(2 * Math.PI * 72 * t + Math.sin(t * 0.7)) * 0.03;
    samples[i] = (samples[i] ?? 0) + rumble + well;
  }
  for (let crackle = 0; crackle < 18; crackle += 1) {
    const start = rng() * 5.6;
    mixNoiseBurst(samples, start, 0.04 + rng() * 0.05, 0.07, rng, 0.001, 0.03, 0.3);
  }
  fadeLoopEdges(samples, 80);
  return samples;
}

function synthesize(id: AudioCueId): Float32Array {
  const rng = createSynthRng(CUE_SEEDS[id]);
  switch (id) {
    case "shop_refresh":
      return generateShopRefresh(rng);
    case "buy":
      return generateBuy();
    case "sell":
      return generateSell();
    case "combat_start":
      return generateCombatStart(rng);
    case "attack":
      return generateAttack(rng);
    case "ability":
      return generateAbility();
    case "hit":
      return generateHit(rng);
    case "victory":
      return generateVictory();
    case "defeat":
      return generateDefeat();
    case "music_loop":
      return generateMusicLoop();
    case "ambience_loop":
      return generateAmbienceLoop(rng);
  }
}

export function generateSound(id: AudioCueId): GeneratedSound {
  const samples = synthesize(id);
  normalize(samples);
  return {
    id,
    sampleRate: SAMPLE_RATE,
    samples,
    durationMs: (samples.length / SAMPLE_RATE) * 1000,
    loop: id === "music_loop" || id === "ambience_loop",
  };
}

export function generateAllSounds(): readonly GeneratedSound[] {
  return AUDIO_CUES.map((id) => generateSound(id));
}

export function hashGeneratedSamples(samples: Float32Array): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < samples.length; i += 1) {
    const quantized = Math.round(((samples[i] ?? 0) + 1) * 32767) & 0xffff;
    hash ^= quantized;
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}
