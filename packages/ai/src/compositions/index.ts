import type { PlayerState } from "@cinderwell/protocol";

import { copiesOwned, pairProgress } from "../evaluation.js";
import type { AiContentView, AiPlaystyle } from "../types.js";

export interface CompositionHint {
  readonly championId: string;
  readonly copies: number;
  readonly pairProgress: number;
}

export function compositionHints(player: PlayerState, content: AiContentView | undefined): CompositionHint[] {
  const ids = new Set<string>();
  for (const unit of [...player.board, ...player.bench]) {
    ids.add(unit.championId);
  }
  for (const offer of player.shop.offers) {
    if (offer.championId !== null) {
      ids.add(offer.championId);
    }
  }
  void content;
  return [...ids]
    .map((championId) => ({
      championId,
      copies: copiesOwned(player, championId),
      pairProgress: pairProgress(player, championId),
    }))
    .sort((left, right) => right.copies - left.copies || left.championId.localeCompare(right.championId));
}

export function compositionBuyBonus(
  player: PlayerState,
  championId: string,
  playstyle: AiPlaystyle,
): number {
  const copies = copiesOwned(player, championId);
  const pairs = pairProgress(player, championId);
  if (playstyle === "reroll") {
    return copies * 8 + pairs * 10;
  }
  if (playstyle === "economy_leveling") {
    return copies * 3 + pairs * 4;
  }
  return copies * 5 + pairs * 7;
}

export const AI_COMPOSITIONS_STATUS = "implemented" as const;
