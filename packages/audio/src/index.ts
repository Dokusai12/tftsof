export {
  AUDIO_BUSES,
  VOLUME_MAX,
  VOLUME_MIN,
  clampVolume,
  createAudioMix,
  createDefaultAudioMix,
  isAudioBus,
  setBusVolume,
  type AudioBus,
  type AudioMixState,
} from "./volume.js";

export {
  AUDIO_CUES,
  CUE_BUS,
  GAMEPLAY_AUDIO_CUES,
  LOOP_AUDIO_CUES,
  isAudioCueId,
  isCombatCue,
  type AudioCueId,
  type GameplayAudioCueId,
  type LoopAudioCueId,
} from "./cues.js";

export {
  DEFAULT_MAX_COMBAT_SOUNDS,
  MAX_COMBAT_SOUNDS_LIMIT,
  MIN_MAX_COMBAT_SOUNDS,
  CombatOverlapLimiter,
  clampMaxCombatSounds,
} from "./overlap.js";

export {
  SAMPLE_RATE,
  generateAllSounds,
  generateSound,
  hashGeneratedSamples,
  type GeneratedSound,
} from "./generate.js";

export {
  createAudioController,
  type AudioController,
  type AudioControllerOptions,
  type PlayCueResult,
  type UnlockResult,
} from "./controller.js";

export {
  createDefaultPlaybackBackend,
  createSilentPlaybackBackend,
  createWebAudioPlaybackBackend,
  type AudioPlaybackBackend,
  type PlaybackMode,
} from "./playback.js";

export {
  AUDIO_PROVENANCE,
  buildAudioProvenance,
  type AudioProvenanceRecord,
} from "./provenance.js";

export const AUDIO_PACKAGE_STATUS = "generated_playback_unwired" as const;
