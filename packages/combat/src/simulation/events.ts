import type { AxialCoord, UnitInstanceId } from "@cinderwell/protocol";

import type { VerificationStatus } from "./rule-labels.js";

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
  readonly mitigatedDamage: number;
  readonly remainingHealth: number;
  readonly damageType: "physical";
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

export type CombatEvent =
  | CombatStartedEvent
  | TargetAcquiredEvent
  | UnitMovedEvent
  | BasicAttackEvent
  | DamageAppliedEvent
  | UnitDiedEvent
  | CombatEndedEvent
  | PlayerDamagePlaceholderEvent;
