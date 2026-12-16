export const AUDIO_BUSES = ["music", "ambience", "interface", "combat"] as const;
export type AudioBus = (typeof AUDIO_BUSES)[number];

export interface AudioMixState {
  readonly volumes: Readonly<Record<AudioBus, number>>;
}

export function createDefaultAudioMix(): AudioMixState {
  return {
    volumes: {
      music: 1,
      ambience: 1,
      interface: 1,
      combat: 1,
    },
  };
}

export const AUDIO_PACKAGE_STATUS = "stub" as const;
