import type { AxialCoord, UnitInstanceId } from "@cinderwell/protocol";

import type { VerificationStatus } from "./rule-labels.js";
import type { CombatTeam, DamageType, StatusKind } from "./state.js";

/**
 * Combat-package events. Protocol `gameEventSchema` is not extended here
 * because that would be a shared-contract change. CombatResult.events remains
 * `unknown[]` as frozen in Wave 0.
 */

export interface CombatStartedEvent {
  readonly type: "combat_started";
  readonly tick: number;
  readonly seed: string;
}

export interface TargetAcquiredEvent {
  readonly type: "target_acquired";
  readonly tick: number;
  readonly unitId: UnitInstanceId;
  readonly targetId: UnitInstanceId;
}

export interface UnitMovedEvent {
  readonly type: "unit_moved";
  readonly tick: number;
  readonly unitId: UnitInstanceId;
  readonly from: AxialCoord;
  readonly to: AxialCoord;
}

export interface BasicAttackEvent {
  readonly type: "basic_attack";
  readonly tick: number;
  readonly attackerId: UnitInstanceId;
  readonly targetId: UnitInstanceId;
}

export interface DamageAppliedEvent {
  readonly type: "damage_applied";
  readonly tick: number;
  readonly sourceId: UnitInstanceId;
  readonly targetId: UnitInstanceId;
  readonly rawDamage: number;
  readonly armor: number;
  readonly magicResist: number;
  readonly mitigatedDamage: number;
  readonly shieldAbsorbed: number;
  readonly healthDamage: number;
  readonly remainingHealth: number;
  readonly damageType: DamageType;
  readonly formulaStatus: VerificationStatus;
}

export interface UnitDiedEvent {
  readonly type: "unit_died";
  readonly tick: number;
  readonly unitId: UnitInstanceId;
  readonly killerId: UnitInstanceId | null;
}

export interface CombatEndedEvent {
  readonly type: "combat_ended";
  readonly tick: number;
  readonly winner: "attacker" | "defender" | "draw";
  readonly reason: "elimination" | "tick_cap" | "empty_start";
}

export interface PlayerDamagePlaceholderEvent {
  readonly type: "player_damage_placeholder";
  readonly tick: number;
  readonly playerDamage: number;
  readonly verification: "unverified";
  readonly notes: string;
}

export interface ManaGainedEvent {
  readonly type: "mana_gained";
  readonly tick: number;
  readonly unitId: UnitInstanceId;
  readonly amount: number;
  readonly remainingMana: number;
  readonly reason: "attack" | "damage_taken";
}

export interface ManaLockedEvent {
  readonly type: "mana_locked";
  readonly tick: number;
  readonly unitId: UnitInstanceId;
  readonly untilTick: number;
}

export interface AbilityCastEvent {
  readonly type: "ability_cast";
  readonly tick: number;
  readonly unitId: UnitInstanceId;
  readonly targetId: UnitInstanceId;
  readonly handlerId: string;
}

export interface HealAppliedEvent {
  readonly type: "heal_applied";
  readonly tick: number;
  readonly sourceId: UnitInstanceId;
  readonly targetId: UnitInstanceId;
  readonly requested: number;
  readonly applied: number;
  readonly remainingHealth: number;
}

export interface ShieldAppliedEvent {
  readonly type: "shield_applied";
  readonly tick: number;
  readonly sourceId: UnitInstanceId;
  readonly targetId: UnitInstanceId;
  readonly amount: number;
  readonly remainingShield: number;
  readonly expiresAtTick: number | null;
}

export interface ShieldAbsorbedEvent {
  readonly type: "shield_absorbed";
  readonly tick: number;
  readonly targetId: UnitInstanceId;
  readonly absorbed: number;
  readonly remainingShield: number;
  readonly remainingDamage: number;
}

export interface ShieldExpiredEvent {
  readonly type: "shield_expired";
  readonly tick: number;
  readonly targetId: UnitInstanceId;
  readonly remainingShield: number;
}

export interface StatusAppliedEvent {
  readonly type: "status_applied";
  readonly tick: number;
  readonly sourceId: UnitInstanceId;
  readonly targetId: UnitInstanceId;
  readonly status: StatusKind;
  readonly untilTick: number;
}

export interface StatusExpiredEvent {
  readonly type: "status_expired";
  readonly tick: number;
  readonly unitId: UnitInstanceId;
  readonly status: StatusKind;
}

export interface ActionPreventedEvent {
  readonly type: "action_prevented";
  readonly tick: number;
  readonly unitId: UnitInstanceId;
  readonly reason: "stun";
}

export interface ProjectileCreatedEvent {
  readonly type: "projectile_created";
  readonly tick: number;
  readonly projectileId: string;
  readonly sourceId: UnitInstanceId;
  readonly targetId: UnitInstanceId;
  readonly origin: "basic_attack" | "ability";
  readonly damageType: DamageType;
  readonly rawDamage: number;
}

export interface ProjectileMovedEvent {
  readonly type: "projectile_moved";
  readonly tick: number;
  readonly projectileId: string;
  readonly hex: AxialCoord;
  readonly targetId: UnitInstanceId;
}

export interface ProjectileHitEvent {
  readonly type: "projectile_hit";
  readonly tick: number;
  readonly projectileId: string;
  readonly sourceId: UnitInstanceId;
  readonly targetId: UnitInstanceId;
}

export interface ProjectileFizzledEvent {
  readonly type: "projectile_fizzled";
  readonly tick: number;
  readonly projectileId: string;
  readonly targetId: UnitInstanceId;
  readonly reason: "target_unavailable";
}

export interface UnitSummonedEvent {
  readonly type: "unit_summoned";
  readonly tick: number;
  readonly sourceId: UnitInstanceId;
  readonly unitId: UnitInstanceId;
  readonly hex: AxialCoord;
  readonly team: CombatTeam;
}

export interface SummonFailedEvent {
  readonly type: "summon_failed";
  readonly tick: number;
  readonly sourceId: UnitInstanceId;
  readonly reason: "no_empty_adjacent_hex";
}

export type CombatEvent =
  | CombatStartedEvent
  | TargetAcquiredEvent
  | UnitMovedEvent
  | BasicAttackEvent
  | DamageAppliedEvent
  | UnitDiedEvent
  | CombatEndedEvent
  | PlayerDamagePlaceholderEvent
  | ManaGainedEvent
  | ManaLockedEvent
  | AbilityCastEvent
  | HealAppliedEvent
  | ShieldAppliedEvent
  | ShieldAbsorbedEvent
  | ShieldExpiredEvent
  | StatusAppliedEvent
  | StatusExpiredEvent
  | ActionPreventedEvent
  | ProjectileCreatedEvent
  | ProjectileMovedEvent
  | ProjectileHitEvent
  | ProjectileFizzledEvent
  | UnitSummonedEvent
  | SummonFailedEvent;
