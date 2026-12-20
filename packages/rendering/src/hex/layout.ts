import type { AxialCoord } from "@cinderwell/protocol";

/**
 * Pointy-top axial layout. Graphical positions follow engine q/r coordinates.
 * X is mirrored so that, from the player's camera looking toward +Z, increasing q
 * reads left-to-right and bench slot 0 sits on the left.
 */
export const HEX_SIZE = 1;

export interface WorldPoint {
  readonly x: number;
  readonly z: number;
}

export function axialToWorld(hex: AxialCoord, size = HEX_SIZE): WorldPoint {
  return {
    x: -size * Math.sqrt(3) * (hex.q + hex.r / 2),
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

/** Bench sits on a dedicated rail in front of the player's deployment rows. */
export function benchHex(slot: number): AxialCoord {
  // Player camera looks toward +z, so screen-left is higher world x / higher q.
  return { q: 7 - slot, r: -2 };
}

export function hexKey(hex: AxialCoord): string {
  return `${hex.q},${hex.r}`;
}

export function boardCentroid(columns: number, rows: number): WorldPoint {
  const first = axialToWorld({ q: 0, r: 0 });
  const last = axialToWorld({ q: columns - 1, r: rows - 1 });
  return {
    x: (first.x + last.x) / 2,
    z: (first.z + last.z) / 2,
  };
}
