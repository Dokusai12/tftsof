import type { PlaystyleWeights, AiPlaystyle } from "./types.js";

export const PLAYSTYLE_WEIGHTS: Readonly<Record<AiPlaystyle, PlaystyleWeights>> = {
  economy_leveling: {
    interest: 1.4,
    leveling: 1.5,
    reroll: 0.35,
    upgrades: 0.9,
    boardStrength: 0.8,
    healthPressure: 0.7,
  },
  reroll: {
    interest: 0.55,
    leveling: 0.45,
    reroll: 1.6,
    upgrades: 1.7,
    boardStrength: 1.1,
    healthPressure: 1.0,
  },
  flexible_adaptive: {
    interest: 1.0,
    leveling: 1.0,
    reroll: 1.0,
    upgrades: 1.2,
    boardStrength: 1.2,
    healthPressure: 1.3,
  },
};

export function playstyleForSlot(slotIndex: number): AiPlaystyle {
  const cycle: readonly AiPlaystyle[] = ["economy_leveling", "reroll", "flexible_adaptive"];
  return cycle[slotIndex % cycle.length] ?? "flexible_adaptive";
}
