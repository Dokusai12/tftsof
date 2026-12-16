import {
  axialToCube,
  type AxialCoord,
} from "@cinderwell/protocol";

import {
  BOARD_COLUMNS,
  COMBAT_BOARD_ROWS,
} from "../simulation/constants.js";

export const HEX_NEIGHBOR_OFFSETS: readonly AxialCoord[] = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 },
];

export interface CombatBoardBounds {
  readonly columns: number;
  readonly rows: number;
}

export function defaultCombatBounds(): CombatBoardBounds {
  return {
    columns: BOARD_COLUMNS.value,
    rows: COMBAT_BOARD_ROWS.value,
  };
}

export function hexKey(coord: AxialCoord): string {
  return `${coord.q},${coord.r}`;
}

export function hexEquals(left: AxialCoord, right: AxialCoord): boolean {
  return left.q === right.q && left.r === right.r;
}

export function hexDistance(left: AxialCoord, right: AxialCoord): number {
  const a = axialToCube(left);
  const b = axialToCube(right);
  return Math.max(Math.abs(a.q - b.q), Math.abs(a.r - b.r), Math.abs(a.s - b.s));
}

export function isInBounds(coord: AxialCoord, bounds: CombatBoardBounds): boolean {
  return (
    coord.q >= 0 &&
    coord.q < bounds.columns &&
    coord.r >= 0 &&
    coord.r < bounds.rows
  );
}

export function neighbors(coord: AxialCoord, bounds: CombatBoardBounds): AxialCoord[] {
  const result: AxialCoord[] = [];
  for (const offset of HEX_NEIGHBOR_OFFSETS) {
    const next = { q: coord.q + offset.q, r: coord.r + offset.r };
    if (isInBounds(next, bounds)) {
      result.push(next);
    }
  }
  return result;
}

export function compareHex(left: AxialCoord, right: AxialCoord): number {
  if (left.q !== right.q) {
    return left.q - right.q;
  }
  return left.r - right.r;
}

export function mirrorLocalHex(
  coord: AxialCoord,
  bounds: CombatBoardBounds,
): AxialCoord {
  return {
    q: bounds.columns - 1 - coord.q,
    r: bounds.rows - 1 - coord.r,
  };
}

export function isLocalDeploymentHex(
  coord: AxialCoord,
  columns: number,
  deploymentRows: number,
): boolean {
  return (
    coord.q >= 0 &&
    coord.q < columns &&
    coord.r >= 0 &&
    coord.r < deploymentRows
  );
}
