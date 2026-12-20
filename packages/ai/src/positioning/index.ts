import type { AxialCoord, PlayerState, UnitInstance } from "@cinderwell/protocol";

import { allBoardHexes, boardCapacity, boardOccupant, emptyBoardHexes } from "../board.js";
import { attackRangeOf, unitPower } from "../evaluation.js";
import type { AiContentView, AiDifficulty } from "../types.js";

export interface PlacementIntent {
  readonly unit: UnitInstance;
  readonly hex: AxialCoord;
}

function preferredHexes(range: number): AxialCoord[] {
  const hexes = allBoardHexes();
  if (range <= 1) {
    return [...hexes].sort((left, right) => right.r - left.r || left.q - right.q);
  }
  return [...hexes].sort((left, right) => left.r - right.r || left.q - right.q);
}

export function chooseDeployHex(
  player: PlayerState,
  unit: UnitInstance,
  content: AiContentView | undefined,
  difficulty: AiDifficulty,
): AxialCoord | null {
  if (player.board.length >= boardCapacity(player.level)) {
    return null;
  }
  const empty = emptyBoardHexes(player);
  if (empty.length === 0) {
    return null;
  }
  if (difficulty === "easy") {
    return empty[0] ?? null;
  }
  const preferred = preferredHexes(attackRangeOf(unit, content));
  return preferred.find((hex) => boardOccupant(player, hex) === undefined) ?? empty[0] ?? null;
}

export function nextReposition(
  player: PlayerState,
  content: AiContentView | undefined,
  difficulty: AiDifficulty,
): PlacementIntent | null {
  if (difficulty === "easy") {
    return null;
  }
  const ranked = [...player.board].sort(
    (left, right) => unitPower(right, content) - unitPower(left, content) || left.instanceId.localeCompare(right.instanceId),
  );
  for (const unit of ranked) {
    if (unit.hex === null) {
      continue;
    }
    const preferred = preferredHexes(attackRangeOf(unit, content)).find(
      (hex) => boardOccupant(player, hex) === undefined || (hex.q === unit.hex?.q && hex.r === unit.hex.r),
    );
    if (preferred === undefined) {
      continue;
    }
    if (preferred.q !== unit.hex.q || preferred.r !== unit.hex.r) {
      if (boardOccupant(player, preferred) === undefined) {
        return { unit, hex: preferred };
      }
    }
  }
  return null;
}

export const AI_POSITIONING_STATUS = "implemented" as const;
