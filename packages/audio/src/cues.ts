import type { AudioBus } from "./volume.js";

export const GAMEPLAY_AUDIO_CUES = [
  "shop_refresh",
  "buy",
  "sell",
  "combat_start",
  "attack",
  "ability",
  "hit",
  "victory",
  "defeat",
] as const;

export const LOOP_AUDIO_CUES = ["music_loop", "ambience_loop"] as const;

export const AUDIO_CUES = [...GAMEPLAY_AUDIO_CUES, ...LOOP_AUDIO_CUES] as const;

export type GameplayAudioCueId = (typeof GAMEPLAY_AUDIO_CUES)[number];
export type LoopAudioCueId = (typeof LOOP_AUDIO_CUES)[number];
export type AudioCueId = (typeof AUDIO_CUES)[number];

export const CUE_BUS: Readonly<Record<AudioCueId, AudioBus>> = {
  shop_refresh: "interface",
  buy: "interface",
  sell: "interface",
  combat_start: "combat",
  attack: "combat",
  ability: "combat",
  hit: "combat",
  victory: "interface",
  defeat: "interface",
  music_loop: "music",
  ambience_loop: "ambience",
};

export function isAudioCueId(value: string): value is AudioCueId {
  return (AUDIO_CUES as readonly string[]).includes(value);
}

export function isCombatCue(cue: AudioCueId): boolean {
  return CUE_BUS[cue] === "combat";
}
