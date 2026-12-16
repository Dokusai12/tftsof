import { MATCH_ASSUMPTIONS } from "@cinderwell/engine";
import type { AxialCoord, PlayerState, UnitInstance } from "@cinderwell/protocol";

export function boardCapacity(level: number): number {
  return Math.max(1, Math.min(level, MATCH_ASSUMPTIONS.maxLevel));
}

export function isBoardHex(hex: AxialCoord): boolean {
  return (
    hex.q >= 0 &&
    hex.q < MATCH_ASSUMPTIONS.boardColumns &&
    hex.r >= 0 &&
    hex.r < MATCH_ASSUMPTIONS.deploymentRowsPerPlayer
  );
}

export function isBenchSlot(slot: number): boolean {
  return slot >= 0 && slot < MATCH_ASSUMPTIONS.benchSlotCount;
}

export function ownedUnits(player: PlayerState): readonly UnitInstance[] {
  return [...player.board, ...player.bench];
}

export function findOwnedUnit(player: PlayerState, unitInstanceId: string): UnitInstance | undefined {
  return ownedUnits(player).find((unit) => unit.instanceId === unitInstanceId);
}

export function boardOccupant(player: PlayerState, hex: AxialCoord): UnitInstance | undefined {
  return player.board.find(
    (unit) => unit.hex !== null && unit.hex.q === hex.q && unit.hex.r === hex.r,
  );
}

export function benchOccupant(player: PlayerState, benchSlot: number): UnitInstance | undefined {
  return player.bench.find((unit) => unit.benchSlot === benchSlot);
}

export function firstEmptyBenchSlot(player: PlayerState): number | null {
  for (let slot = 0; slot < MATCH_ASSUMPTIONS.benchSlotCount; slot += 1) {
    if (benchOccupant(player, slot) === undefined) {
      return slot;
    }
  }
  return null;
}

export function allBoardHexes(): AxialCoord[] {
  const hexes: AxialCoord[] = [];
  for (let r = 0; r < MATCH_ASSUMPTIONS.deploymentRowsPerPlayer; r += 1) {
    for (let q = 0; q < MATCH_ASSUMPTIONS.boardColumns; q += 1) {
      hexes.push({ q, r });
    }
  }
  return hexes;
}

export function emptyBoardHexes(player: PlayerState): AxialCoord[] {
  return allBoardHexes().filter((hex) => boardOccupant(player, hex) === undefined);
}

export function interestFromGold(gold: number): number {
  return Math.min(
    MATCH_ASSUMPTIONS.interestCap,
    Math.floor(Math.max(0, gold) / 10) * MATCH_ASSUMPTIONS.interestGoldPerTen,
  );
}
