import { createAudioController, type AudioController } from "@cinderwell/audio";

let controller: AudioController | null = null;

export function getMatchAudio(): AudioController {
  if (controller === null) {
    controller = createAudioController({
      volumes: { music: 0.55, ambience: 0.4, interface: 0.8, combat: 0.85 },
      maxCombatSounds: 8,
    });
  }
  return controller;
}

export async function unlockMatchAudio(): Promise<void> {
  const audio = getMatchAudio();
  await audio.unlock();
  audio.startLoop("music_loop");
  audio.startLoop("ambience_loop");
}

export function playMatchCue(cue: string): void {
  getMatchAudio().play(cue);
}

export function playCombatPlaybackCues(
  events: readonly unknown[],
  fromIndex: number,
  toIndex: number,
): void {
  const audio = getMatchAudio();
  for (let index = fromIndex; index < toIndex && index < events.length; index += 1) {
    const event = events[index];
    if (event === null || typeof event !== "object" || !("type" in event)) {
      continue;
    }
    const type = String((event as { type: unknown }).type);
    if (type === "basic_attack") {
      audio.play("attack");
    } else if (type === "ability_cast") {
      audio.play("ability");
    } else if (type === "damage_applied") {
      audio.play("hit");
    }
  }
}
