import type { AxialCoord, PlayerState, UnitInstance } from "@cinderwell/protocol";

import { MATCH_ASSUMPTIONS } from "./assumptions.js";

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

export function hexKey(hex: AxialCoord): string {
  return `${hex.q},${hex.r}`;
}

export function findUnit(
  player: PlayerState,
  unitInstanceId: string,
): UnitInstance | undefined {
  return (
    player.board.find((unit) => unit.instanceId === unitInstanceId) ??
    player.bench.find((unit) => unit.instanceId === unitInstanceId)
  );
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

export function cloneUnit(unit: UnitInstance): UnitInstance {
  return {
    ...unit,
    hex: unit.hex === null ? null : { q: unit.hex.q, r: unit.hex.r },
    itemIds: [...unit.itemIds],
  };
}
