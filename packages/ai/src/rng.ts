import { createSeededRng, type SeededRng } from "@cinderwell/engine";

export function createAiRng(seed: string): SeededRng {
  return createSeededRng(seed);
}

export function decisionSeed(parts: {
  readonly seed: string;
  readonly playerId: string;
  readonly roundIndex: number;
  readonly sequence: number;
  readonly playstyle: string;
  readonly difficulty: string;
  readonly step: number;
}): string {
  return [
    parts.seed,
    parts.playerId,
    String(parts.roundIndex),
    String(parts.sequence),
    parts.playstyle,
    parts.difficulty,
    String(parts.step),
  ].join("::");
}
