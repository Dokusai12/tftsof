import type {
  AxialCoord,
  ChampionCombatStats,
  ChampionId,
  ItemId,
  PlayerId,
  UnitInstanceId,
} from "@cinderwell/protocol";

import type { CombatUnitSnapshot } from "./contracts.js";

export type CombatTeam = "attacker" | "defender";

export interface CombatRuntimeUnit {
  readonly instanceId: UnitInstanceId;
  readonly championId: ChampionId;
  readonly starLevel: number;
  readonly itemIds: readonly ItemId[];
  readonly playerId: PlayerId;
  readonly team: CombatTeam;
  hex: AxialCoord;
  health: number;
  readonly maxHealth: number;
  readonly attackDamage: number;
  readonly armor: number;
  readonly attackRange: number;
  readonly attackIntervalTicks: number;
  readonly moveIntervalTicks: number;
  nextAttackTick: number;
  nextMoveTick: number;
  targetId: UnitInstanceId | null;
  alive: boolean;
}

function runtimeStats(unit: CombatRuntimeUnit): ChampionCombatStats {
  return {
    maxHealth: unit.maxHealth,
    attackDamage: unit.attackDamage,
    armor: unit.armor,
    attackRange: unit.attackRange,
    attackIntervalTicks: unit.attackIntervalTicks,
    moveIntervalTicks: unit.moveIntervalTicks,
  };
}

export function toSnapshot(unit: CombatRuntimeUnit): CombatUnitSnapshot {
  return {
    instanceId: unit.instanceId,
    championId: unit.championId,
    starLevel: unit.starLevel,
    hex: { q: unit.hex.q, r: unit.hex.r },
    itemIds: [...unit.itemIds],
    stats: runtimeStats(unit),
  };
}
