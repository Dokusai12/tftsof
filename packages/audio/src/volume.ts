export const AUDIO_BUSES = ["music", "ambience", "interface", "combat"] as const;
export type AudioBus = (typeof AUDIO_BUSES)[number];

export const VOLUME_MIN = 0;
export const VOLUME_MAX = 1;

export interface AudioMixState {
  readonly volumes: Readonly<Record<AudioBus, number>>;
}

export function isAudioBus(value: string): value is AudioBus {
  return (AUDIO_BUSES as readonly string[]).includes(value);
}

/**
 * Clamp a mixer volume into the inclusive range [0, 1].
 * Non-finite values collapse to silence so a bad slider cannot blow the mix.
 */
export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) {
    return VOLUME_MIN;
  }
  if (value < VOLUME_MIN) {
    return VOLUME_MIN;
  }
  if (value > VOLUME_MAX) {
    return VOLUME_MAX;
  }
  return value;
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

export function createAudioMix(
  volumes: Partial<Readonly<Record<AudioBus, number>>> = {},
): AudioMixState {
  const defaults = createDefaultAudioMix().volumes;
  return {
    volumes: {
      music: clampVolume(volumes.music ?? defaults.music),
      ambience: clampVolume(volumes.ambience ?? defaults.ambience),
      interface: clampVolume(volumes.interface ?? defaults.interface),
      combat: clampVolume(volumes.combat ?? defaults.combat),
    },
  };
}

export function setBusVolume(mix: AudioMixState, bus: AudioBus, volume: number): AudioMixState {
  return {
    volumes: {
      ...mix.volumes,
      [bus]: clampVolume(volume),
    },
  };
}
