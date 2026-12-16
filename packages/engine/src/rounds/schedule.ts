export const ROUND_KINDS = [
  "opening_encounter",
  "pve",
  "pvp",
  "augment",
  "carousel",
] as const;

export type RoundKind = (typeof ROUND_KINDS)[number];

export interface RoundDescriptor {
  readonly roundIndex: number;
  readonly stageLabel: string;
  readonly kind: RoundKind;
}

/**
 * Cinderwell round-kind schedule used by the match engine.
 * Stage labels follow an 8-stage, 7-round layout. Round kinds after stage 1
 * follow the project research schedule and remain unverified as frozen
 * Cinderwell rules. Later rounds continue as PvP until the safety cap.
 */
export function describeRound(roundIndex: number): RoundDescriptor {
  if (roundIndex < 0) {
    throw new Error("roundIndex must be non-negative.");
  }

  const stage = Math.floor(roundIndex / 7) + 1;
  const roundInStage = (roundIndex % 7) + 1;
  const stageLabel = `${stage}-${roundInStage}`;

  if (roundIndex === 0) {
    return { roundIndex, stageLabel, kind: "opening_encounter" };
  }
  if (roundIndex >= 1 && roundIndex <= 3) {
    return { roundIndex, stageLabel, kind: "pve" };
  }
  if (roundInStage === 4 && stage >= 2) {
    return { roundIndex, stageLabel, kind: "carousel" };
  }
  if ((stage === 2 && roundInStage === 1) || (stage >= 3 && stage <= 4 && roundInStage === 2)) {
    return { roundIndex, stageLabel, kind: "augment" };
  }
  if (roundInStage === 7 && stage >= 2) {
    return { roundIndex, stageLabel, kind: "pve" };
  }
  return { roundIndex, stageLabel, kind: "pvp" };
}

export function isCombatRound(kind: RoundKind): boolean {
  return kind === "pve" || kind === "pvp" || kind === "augment" || kind === "carousel";
}
