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
export type AttackDelivery = "auto" | "melee" | "projectile";
export type DamageType = "physical" | "magic" | "true";
export type StatusKind = "stun";

export interface CombatShield {
  amount: number;
  readonly sourceId: UnitInstanceId;
  readonly appliedTick: number;
  readonly sequence: number;
  readonly expiresAtTick: number | null;
}

export interface CombatStatus {
  readonly kind: StatusKind;
  readonly sourceId: UnitInstanceId;
  readonly appliedTick: number;
  untilTick: number;
}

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
  readonly maxMana: number;
  mana: number;
  readonly manaPerAttack: number;
  readonly manaPerDamageTaken: number;
  readonly magicResist: number;
  readonly abilityPower: number;
  readonly manaLockTicks: number;
  readonly abilityHandlerId: string;
  readonly attackDelivery: AttackDelivery;
  manaLockUntilTick: number;
  nextAttackTick: number;
  nextMoveTick: number;
  targetId: UnitInstanceId | null;
  alive: boolean;
  shields: CombatShield[];
  statuses: CombatStatus[];
  readonly summoned: boolean;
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

export function shieldTotal(unit: CombatRuntimeUnit): number {
  return unit.shields.reduce((sum, shield) => sum + shield.amount, 0);
}

export function isStunned(unit: CombatRuntimeUnit, tick: number): boolean {
  return unit.statuses.some(
    (status) => status.kind === "stun" && tick < status.untilTick,
  );
}

export function isManaLocked(unit: CombatRuntimeUnit, tick: number): boolean {
  return tick < unit.manaLockUntilTick;
}

export function usesProjectileAttack(unit: CombatRuntimeUnit): boolean {
  if (unit.attackDelivery === "projectile") {
    return true;
  }
  if (unit.attackDelivery === "melee") {
    return false;
  }
  return unit.attackRange > 1;
}
