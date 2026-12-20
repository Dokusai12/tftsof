import { CUE_BUS, isAudioCueId, isCombatCue, type AudioCueId } from "./cues.js";
import { generateSound, type GeneratedSound } from "./generate.js";
import {
  CombatOverlapLimiter,
  DEFAULT_MAX_COMBAT_SOUNDS,
  clampMaxCombatSounds,
} from "./overlap.js";
import {
  createDefaultPlaybackBackend,
  type AudioPlaybackBackend,
  type PlaybackMode,
  type PlaybackVoiceHandle,
} from "./playback.js";
import {
  AUDIO_BUSES,
  clampVolume,
  createAudioMix,
  setBusVolume,
  type AudioBus,
  type AudioMixState,
} from "./volume.js";

export interface AudioControllerOptions {
  readonly volumes?: Partial<Readonly<Record<AudioBus, number>>>;
  readonly maxCombatSounds?: number;
  readonly now?: () => number;
  readonly playback?: AudioPlaybackBackend;
}

export type PlayCueResult =
  | {
      readonly played: true;
      readonly cue: AudioCueId;
      readonly bus: AudioBus;
    }
  | {
      readonly played: false;
      readonly cue: string;
      readonly reason: "unknown_cue" | "combat_overlap_cap" | "disposed";
    };

export interface UnlockResult {
  readonly mode: PlaybackMode;
}

export interface AudioController {
  unlock(): Promise<UnlockResult>;
  play(cue: string): PlayCueResult;
  startLoop(cue: "music_loop" | "ambience_loop"): PlayCueResult;
  stopLoop(cue: "music_loop" | "ambience_loop"): void;
  setVolume(bus: AudioBus, volume: number): number;
  getVolume(bus: AudioBus): number;
  getMix(): AudioMixState;
  getMaxCombatSounds(): number;
  getActiveCombatSoundCount(): number;
  stopAll(): void;
  dispose(): void;
}

export function createAudioController(options: AudioControllerOptions = {}): AudioController {
  let mix = createAudioMix(options.volumes);
  const maxCombatSounds = clampMaxCombatSounds(options.maxCombatSounds ?? DEFAULT_MAX_COMBAT_SOUNDS);
  const limiter = new CombatOverlapLimiter(maxCombatSounds);
  const now = options.now ?? (() => Date.now());
  const playback = options.playback ?? createDefaultPlaybackBackend();
  const cache = new Map<AudioCueId, GeneratedSound>();
  const loops = new Map<"music_loop" | "ambience_loop", PlaybackVoiceHandle>();
  let disposed = false;

  const soundFor = (cue: AudioCueId): GeneratedSound => {
    const cached = cache.get(cue);
    if (cached !== undefined) {
      return cached;
    }
    const generated = generateSound(cue);
    cache.set(cue, generated);
    return generated;
  };

  const applyMixToBackend = (): void => {
    for (const bus of AUDIO_BUSES) {
      playback.setBusVolume(bus, mix.volumes[bus]);
    }
  };

  applyMixToBackend();

  const playInternal = (cue: string, loop: boolean): PlayCueResult => {
    if (disposed) {
      return { played: false, cue, reason: "disposed" };
    }
    if (!isAudioCueId(cue)) {
      return { played: false, cue, reason: "unknown_cue" };
    }

    const bus = CUE_BUS[cue];
    const sound = soundFor(cue);

    if (isCombatCue(cue) && !loop) {
      const voiceId = limiter.tryStart(now(), sound.durationMs);
      if (voiceId === null) {
        return { played: false, cue, reason: "combat_overlap_cap" };
      }
    }

    if (loop && (cue === "music_loop" || cue === "ambience_loop")) {
      loops.get(cue)?.stop();
    }

    const handle = playback.play(sound, bus, 1, loop);
    if (loop && handle !== null && (cue === "music_loop" || cue === "ambience_loop")) {
      loops.set(cue, handle);
    }

    return { played: true, cue, bus };
  };

  return {
    async unlock() {
      if (disposed) {
        return { mode: "silent" };
      }
      const mode = await playback.unlock();
      applyMixToBackend();
      return { mode };
    },
    play(cue) {
      if (cue === "music_loop" || cue === "ambience_loop") {
        return playInternal(cue, true);
      }
      return playInternal(cue, false);
    },
    startLoop(cue) {
      return playInternal(cue, true);
    },
    stopLoop(cue) {
      loops.get(cue)?.stop();
      loops.delete(cue);
    },
    setVolume(bus, volume) {
      mix = setBusVolume(mix, bus, volume);
      playback.setBusVolume(bus, mix.volumes[bus]);
      return mix.volumes[bus];
    },
    getVolume(bus) {
      return mix.volumes[bus];
    },
    getMix() {
      return mix;
    },
    getMaxCombatSounds() {
      return maxCombatSounds;
    },
    getActiveCombatSoundCount() {
      return limiter.activeCount(now());
    },
    stopAll() {
      playback.stopAll();
      limiter.stopAll();
      loops.clear();
    },
    dispose() {
      if (disposed) {
        return;
      }
      disposed = true;
      this.stopAll();
      playback.dispose();
      cache.clear();
    },
  };
}

export { clampVolume };
