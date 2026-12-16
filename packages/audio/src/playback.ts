import type { GeneratedSound } from "./generate.js";
import type { AudioBus } from "./volume.js";

export type PlaybackMode = "webaudio" | "silent";

export interface PlaybackVoiceHandle {
  readonly stop: () => void;
}

export interface AudioPlaybackBackend {
  readonly mode: PlaybackMode;
  unlock(): Promise<PlaybackMode>;
  play(sound: GeneratedSound, bus: AudioBus, volume: number, loop: boolean): PlaybackVoiceHandle | null;
  setBusVolume(bus: AudioBus, volume: number): void;
  stopAll(): void;
  dispose(): void;
}

export function createSilentPlaybackBackend(): AudioPlaybackBackend {
  return {
    mode: "silent",
    async unlock() {
      return "silent";
    },
    play() {
      return { stop() {} };
    },
    setBusVolume() {},
    stopAll() {},
    dispose() {},
  };
}

function getAudioContextConstructor(): (typeof AudioContext) | null {
  const scope = globalThis as typeof globalThis & {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return scope.AudioContext ?? scope.webkitAudioContext ?? null;
}

export function createWebAudioPlaybackBackend(): AudioPlaybackBackend | null {
  const Ctor = getAudioContextConstructor();
  if (Ctor === null) {
    return null;
  }

  let context: AudioContext | null = null;
  const busGains = new Map<AudioBus, GainNode>();
  const active = new Set<AudioBufferSourceNode>();
  const volumes: Record<AudioBus, number> = {
    music: 1,
    ambience: 1,
    interface: 1,
    combat: 1,
  };

  const ensureGraph = (): AudioContext => {
    if (context !== null) {
      return context;
    }
    context = new Ctor();
    (["music", "ambience", "interface", "combat"] as const).forEach((bus) => {
      const gain = context!.createGain();
      gain.gain.value = volumes[bus];
      gain.connect(context!.destination);
      busGains.set(bus, gain);
    });
    return context;
  };

  return {
    mode: "webaudio",
    async unlock() {
      const ctx = ensureGraph();
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
      return ctx.state === "running" ? "webaudio" : "silent";
    },
    play(sound, bus, volume, loop) {
      if (context === null || volume <= 0) {
        return null;
      }
      const busGain = busGains.get(bus);
      if (busGain === undefined) {
        return null;
      }
      const buffer = context.createBuffer(1, sound.samples.length, sound.sampleRate);
      buffer.copyToChannel(Float32Array.from(sound.samples), 0);
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = loop;
      const voiceGain = context.createGain();
      voiceGain.gain.value = volume;
      source.connect(voiceGain);
      voiceGain.connect(busGain);
      source.start();
      active.add(source);
      source.onended = () => {
        active.delete(source);
        try {
          source.disconnect();
          voiceGain.disconnect();
        } catch {
          // Already disconnected after stop.
        }
      };
      return {
        stop() {
          try {
            source.stop();
          } catch {
            // Source may already have ended.
          }
        },
      };
    },
    setBusVolume(bus, volume) {
      volumes[bus] = volume;
      const gain = busGains.get(bus);
      if (gain !== undefined) {
        gain.gain.value = volume;
      }
    },
    stopAll() {
      for (const source of active) {
        try {
          source.stop();
        } catch {
          // Ignore already-stopped sources.
        }
      }
      active.clear();
    },
    dispose() {
      this.stopAll();
      if (context !== null) {
        void context.close();
        context = null;
      }
      busGains.clear();
    },
  };
}

export function createDefaultPlaybackBackend(): AudioPlaybackBackend {
  return createWebAudioPlaybackBackend() ?? createSilentPlaybackBackend();
}
