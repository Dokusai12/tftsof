import type { AxialCoord } from "@cinderwell/protocol";

/** Pointy-top axial layout. Graphical positions follow engine q/r coordinates. */
export const HEX_SIZE = 1;

export interface WorldPoint {
  readonly x: number;
  readonly z: number;
}

export function axialToWorld(hex: AxialCoord, size = HEX_SIZE): WorldPoint {
  return {
    x: size * Math.sqrt(3) * (hex.q + hex.r / 2),
    z: size * 1.5 * hex.r,
  };
}

export function planningBoardHexes(columns: number, rows: number): AxialCoord[] {
  const hexes: AxialCoord[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let q = 0; q < columns; q += 1) {
      hexes.push({ q, r });
    }
  }
  return hexes;
}

export function combatBoardHexes(columns: number, rows: number): AxialCoord[] {
  return planningBoardHexes(columns, rows);
}

export function benchHex(slot: number): AxialCoord {
  return { q: slot - 1, r: -2 };
}

export function hexKey(hex: AxialCoord): string {
  return `${hex.q},${hex.r}`;
}
