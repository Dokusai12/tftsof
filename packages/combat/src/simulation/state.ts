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
export type StatusKind =
  | "stun"
  | "stun_immune"
  | "cc_immune"
  | "damage_immune"
  | "untargetable";

export const IMMUNITY_STATUS_KINDS = [
  "stun_immune",
  "cc_immune",
  "damage_immune",
  "untargetable",
] as const;
export type ImmunityStatusKind = (typeof IMMUNITY_STATUS_KINDS)[number];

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

export interface CombatDot {
  readonly sourceId: UnitInstanceId;
  readonly damageType: DamageType;
  readonly damagePerTick: number;
  readonly intervalTicks: number;
  nextTick: number;
  readonly untilTick: number;
  readonly sequence: number;
}

export interface AttackWindup {
  readonly targetId: UnitInstanceId;
  remainingTicks: number;
  readonly rawDamage: number;
  readonly damageType: DamageType;
  readonly critical: boolean;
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
  readonly critChancePercent: number;
  readonly critDamagePercent: number;
  readonly windupTicks: number;
  manaLockUntilTick: number;
  nextAttackTick: number;
  nextMoveTick: number;
  targetId: UnitInstanceId | null;
  alive: boolean;
  shields: CombatShield[];
  statuses: CombatStatus[];
  dots: CombatDot[];
  windup: AttackWindup | null;
  resurrectCharges: number;
  readonly resurrectDelayTicks: number;
  readonly resurrectHealthPercent: number;
  readonly onDeathHandlerId: string | null;
  readonly onKillHandlerId: string | null;
  readonly summoned: boolean;
}

export interface PendingResurrection {
  readonly unitId: UnitInstanceId;
  readonly atTick: number;
  readonly healthPercent: number;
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

export function hasStatus(
  unit: CombatRuntimeUnit,
  kind: StatusKind,
  tick: number,
): boolean {
  return unit.statuses.some((status) => status.kind === kind && tick < status.untilTick);
}

export function isStunned(unit: CombatRuntimeUnit, tick: number): boolean {
  return hasStatus(unit, "stun", tick);
}

export function isCrowdControlImmune(unit: CombatRuntimeUnit, tick: number): boolean {
  return hasStatus(unit, "cc_immune", tick) || hasStatus(unit, "stun_immune", tick);
}

export function isDamageImmune(unit: CombatRuntimeUnit, tick: number): boolean {
  return hasStatus(unit, "damage_immune", tick);
}

export function isUntargetable(unit: CombatRuntimeUnit, tick: number): boolean {
  return hasStatus(unit, "untargetable", tick);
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
