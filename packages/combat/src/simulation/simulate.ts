import { tryCastAbility } from "../abilities/cast.js";
import { grantMana } from "../abilities/mana.js";
import { rollCriticalStrike } from "../damage/crit.js";
import { dealDamage } from "../damage/deal-damage.js";
import { livingOrPendingCount } from "../effects/death.js";
import { tickDots } from "../effects/dot.js";
import { processPendingResurrections } from "../effects/resurrect.js";
import { expireShields } from "../effects/shield.js";
import { expireStatuses } from "../effects/status.js";
import { applyMove, chooseMoveStep, inAttackRange } from "../movement/step.js";
import { advanceProjectiles } from "../projectiles/advance.js";
import { createProjectile } from "../projectiles/create-projectile.js";
import { acquireTarget, compareUnitIds } from "../targeting/acquire-target.js";
import {
  COMBAT_TICK_CAP,
  PLAYER_DAMAGE_PLACEHOLDER,
} from "./constants.js";
import type { CombatContext } from "./context.js";
import {
  combatInputSchema,
  type CombatInput,
  type CombatResult,
  type CombatStatistics,
} from "./contracts.js";
import type { CombatEvent } from "./events.js";
import { hashCombatState } from "./hash.js";
import { attackIntervalFor, updateOvertime } from "./overtime.js";
import {
  combatSimulationConfigSchema,
  type CombatSimulationConfig,
} from "./profiles.js";
import { createCombatRng } from "./rng.js";
import {
  combatBounds,
  occupancyMap,
  spawnCombatUnits,
} from "./setup.js";
import {
  isStunned,
  shieldTotal,
  toSnapshot,
  usesProjectileAttack,
  type CombatRuntimeUnit,
  type CombatTeam,
} from "./state.js";

export class CombatSimulationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CombatSimulationError";
  }
}

function livingCount(units: readonly CombatRuntimeUnit[], team: CombatTeam): number {
  return units.filter((unit) => unit.alive && unit.team === team).length;
}

function fightCount(context: CombatContext, team: CombatTeam): number {
  return livingOrPendingCount(context, team);
}

function livingUnits(units: readonly CombatRuntimeUnit[]): CombatRuntimeUnit[] {
  return units.filter((unit) => unit.alive);
}

function placeholderPlayerDamage(
  winner: CombatResult["winner"],
  units: readonly CombatRuntimeUnit[],
): number {
  if (winner === "draw") {
    return 0;
  }
  return livingCount(units, winner);
}

function hashFinalState(
  seed: string,
  tick: number,
  winner: CombatResult["winner"],
  context: CombatContext,
): string {
  const snapshot = {
    seed,
    tick,
    winner,
    overtimeStacks: context.overtimeStacks,
    units: [...context.units]
      .sort((left, right) => compareUnitIds(left.instanceId, right.instanceId))
      .map((unit) => ({
        instanceId: unit.instanceId,
        team: unit.team,
        alive: unit.alive,
        health: unit.health,
        mana: unit.mana,
        shield: shieldTotal(unit),
        hex: unit.hex,
        targetId: unit.targetId,
        manaLockUntilTick: unit.manaLockUntilTick,
        windup: unit.windup,
        dots: unit.dots.map((dot) => ({
          sourceId: dot.sourceId,
          nextTick: dot.nextTick,
          untilTick: dot.untilTick,
          damagePerTick: dot.damagePerTick,
        })),
        statuses: unit.statuses.map((status) => ({
          kind: status.kind,
          untilTick: status.untilTick,
        })),
        resurrectCharges: unit.resurrectCharges,
      })),
    pendingResurrections: [...context.pendingResurrections],
    projectiles: [...context.projectiles]
      .sort((left, right) => {
        if (left.id < right.id) {
          return -1;
        }
        if (left.id > right.id) {
          return 1;
        }
        return 0;
      })
      .map((projectile) => ({
        id: projectile.id,
        sourceId: projectile.sourceId,
        targetId: projectile.targetId,
        hex: projectile.hex,
        rawDamage: projectile.rawDamage,
        damageType: projectile.damageType,
        critical: projectile.critical,
      })),
  };
  return hashCombatState(snapshot);
}

function determineWinner(
  context: CombatContext,
): CombatResult["winner"] | null {
  const attackers = fightCount(context, "attacker");
  const defenders = fightCount(context, "defender");
  if (attackers === 0 && defenders === 0) {
    return "draw";
  }
  if (defenders === 0) {
    return "attacker";
  }
  if (attackers === 0) {
    return "defender";
  }
  return null;
}

function resolveAttackHit(
  context: CombatContext,
  unit: CombatRuntimeUnit,
  target: CombatRuntimeUnit,
  rawDamage: number,
  critical: boolean,
): void {
  context.events.push({
    type: "basic_attack",
    tick: context.tick,
    attackerId: unit.instanceId,
    targetId: target.instanceId,
  });
  if (critical) {
    context.events.push({
      type: "critical_hit",
      tick: context.tick,
      sourceId: unit.instanceId,
      targetId: target.instanceId,
      rawDamage,
    });
  }

  if (usesProjectileAttack(unit)) {
    createProjectile(context, {
      source: unit,
      target,
      rawDamage,
      damageType: "physical",
      origin: "basic_attack",
      critical,
    });
  } else {
    dealDamage(context, {
      sourceId: unit.instanceId,
      target,
      rawDamage,
      damageType: "physical",
      critical,
    });
  }

  grantMana(context, unit, unit.manaPerAttack, "attack");
  unit.nextAttackTick = context.tick + attackIntervalFor(context, unit.attackIntervalTicks);
}

function startOrPerformAttack(
  context: CombatContext,
  unit: CombatRuntimeUnit,
  target: CombatRuntimeUnit,
): void {
  const crit = rollCriticalStrike(context, unit, unit.attackDamage);
  if (unit.windupTicks <= 0) {
    resolveAttackHit(context, unit, target, crit.rawDamage, crit.critical);
    return;
  }

  unit.windup = {
    targetId: target.instanceId,
    remainingTicks: unit.windupTicks,
    rawDamage: crit.rawDamage,
    damageType: "physical",
    critical: crit.critical,
  };
  unit.nextAttackTick = context.tick + attackIntervalFor(context, unit.attackIntervalTicks);
  context.events.push({
    type: "attack_windup_started",
    tick: context.tick,
    attackerId: unit.instanceId,
    targetId: target.instanceId,
    windupTicks: unit.windupTicks,
  });
}

function progressWindup(context: CombatContext, unit: CombatRuntimeUnit): boolean {
  const windup = unit.windup;
  if (windup === null) {
    return false;
  }
  if (isStunned(unit, context.tick)) {
    context.events.push({
      type: "attack_windup_cancelled",
      tick: context.tick,
      attackerId: unit.instanceId,
      targetId: windup.targetId,
      reason: "stunned",
    });
    unit.windup = null;
    return true;
  }

  const target = context.units.find((candidate) => candidate.instanceId === windup.targetId);
  if (target === undefined || !target.alive) {
    context.events.push({
      type: "attack_windup_cancelled",
      tick: context.tick,
      attackerId: unit.instanceId,
      targetId: windup.targetId,
      reason: "target_unavailable",
    });
    unit.windup = null;
    return true;
  }
  if (!inAttackRange(unit, target)) {
    context.events.push({
      type: "attack_windup_cancelled",
      tick: context.tick,
      attackerId: unit.instanceId,
      targetId: windup.targetId,
      reason: "out_of_range",
    });
    unit.windup = null;
    return true;
  }

  windup.remainingTicks -= 1;
  if (windup.remainingTicks > 0) {
    return true;
  }

  unit.windup = null;
  resolveAttackHit(context, unit, target, windup.rawDamage, windup.critical);
  return true;
}

function actUnit(context: CombatContext, unit: CombatRuntimeUnit): void {
  if (!unit.alive) {
    return;
  }
  if (progressWindup(context, unit)) {
    if (isStunned(unit, context.tick) && unit.windup === null) {
      context.events.push({
        type: "action_prevented",
        tick: context.tick,
        unitId: unit.instanceId,
        reason: "stun",
      });
    }
    return;
  }
  if (isStunned(unit, context.tick)) {
    context.events.push({
      type: "action_prevented",
      tick: context.tick,
      unitId: unit.instanceId,
      reason: "stun",
    });
    return;
  }

  const target = acquireTarget(unit, context.units, context.tick);
  if (target === null) {
    unit.targetId = null;
    return;
  }

  if (unit.targetId !== target.instanceId) {
    unit.targetId = target.instanceId;
    context.events.push({
      type: "target_acquired",
      tick: context.tick,
      unitId: unit.instanceId,
      targetId: target.instanceId,
    });
  }

  if (tryCastAbility(context, unit)) {
    return;
  }

  if (inAttackRange(unit, target)) {
    if (context.tick < unit.nextAttackTick) {
      return;
    }
    startOrPerformAttack(context, unit, target);
    return;
  }

  if (context.tick < unit.nextMoveTick) {
    return;
  }

  const step = chooseMoveStep(unit, target, context.units, context.bounds);
  if (step === null) {
    unit.nextMoveTick = context.tick + 1;
    return;
  }

  const occupied = occupancyMap(context.units);
  const occupant = occupied.get(`${step.q},${step.r}`);
  if (occupant !== undefined && occupant.instanceId !== unit.instanceId) {
    unit.nextMoveTick = context.tick + 1;
    return;
  }

  const from = applyMove(unit, step);
  unit.nextMoveTick = context.tick + unit.moveIntervalTicks;
  context.events.push({
    type: "unit_moved",
    tick: context.tick,
    unitId: unit.instanceId,
    from,
    to: { q: step.q, r: step.r },
  });
}

/**
 * Deterministic combat loop. Identical seed, CombatInput, and config reproduce
 * the same finalStateHash. Each CombatUnitSnapshot carries the fight-time stats
 * used by that unit. Optional combat-only config supplies mana, abilities,
 * shields, and other fields that are not on the shared snapshot contract.
 */
export function simulateCombat(
  rawInput: CombatInput,
  rawConfig?: CombatSimulationConfig,
): CombatResult {
  const input = combatInputSchema.parse(rawInput);
  const parsedConfig =
    rawConfig === undefined
      ? undefined
      : combatSimulationConfigSchema.parse({
          unitStats: rawConfig.unitStats,
          tickCap: rawConfig.tickCap,
          abilityHandlers: rawConfig.abilityHandlers,
          overtimeStartTick: rawConfig.overtimeStartTick,
        });
  const config =
    parsedConfig === undefined
      ? rawConfig?.contentAbilityHandlers === undefined
        ? undefined
        : { contentAbilityHandlers: rawConfig.contentAbilityHandlers }
      : rawConfig?.contentAbilityHandlers === undefined
        ? parsedConfig
        : { ...parsedConfig, contentAbilityHandlers: rawConfig.contentAbilityHandlers };

  const tickCap = config?.tickCap ?? COMBAT_TICK_CAP.value;
  const rng = createCombatRng(input.seed);
  const bounds = combatBounds();
  const units = spawnCombatUnits(input, config);
  const events: CombatEvent[] = [];
  const damageByUnit: Record<string, number> = {};

  const context: CombatContext = {
    tick: 0,
    units,
    projectiles: [],
    events,
    damageByUnit,
    rng,
    bounds,
    config,
    nextProjectileSeq: 0,
    nextSummonSeq: 0,
    nextEffectSeq: 0,
    recursionDepth: 0,
    overtimeStacks: 0,
    pendingResurrections: [],
  };

  events.push({
    type: "combat_started",
    tick: 0,
    seed: input.seed,
  });

  let tick = 0;
  let winner = determineWinner(context);
  let endReason: "elimination" | "tick_cap" | "empty_start" =
    winner === null ? "elimination" : "empty_start";

  while (winner === null && tick < tickCap) {
    tick += 1;
    context.tick = tick;

    expireStatuses(context);
    expireShields(context);
    updateOvertime(context);
    tickDots(context);
    advanceProjectiles(context);
    processPendingResurrections(context);

    winner = determineWinner(context);
    if (winner !== null) {
      endReason = "elimination";
      break;
    }

    const actorIds = livingUnits(units)
      .map((unit) => unit.instanceId)
      .sort(compareUnitIds);

    for (const actorId of actorIds) {
      const unit = units.find((candidate) => candidate.instanceId === actorId);
      if (unit === undefined) {
        continue;
      }
      actUnit(context, unit);
    }

    winner = determineWinner(context);
    if (winner !== null) {
      endReason = "elimination";
    }
  }

  if (winner === null) {
    winner = "draw";
    endReason = "tick_cap";
  }

  // Mix one RNG sample into the hash input so the seed is consumed even when
  // targeting uses deterministic tie-breaks rather than random choice.
  const seedMix = rng.nextUint32();
  const playerDamage = placeholderPlayerDamage(winner, units);
  events.push({
    type: "combat_ended",
    tick,
    winner,
    reason: endReason,
  });
  events.push({
    type: "player_damage_placeholder",
    tick,
    playerDamage,
    verification: PLAYER_DAMAGE_PLACEHOLDER.status,
    notes: PLAYER_DAMAGE_PLACEHOLDER.notes,
  });

  const survivingUnits = livingUnits(units)
    .sort((left, right) => compareUnitIds(left.instanceId, right.instanceId))
    .map((unit) => toSnapshot(unit));

  const statistics: CombatStatistics = {
    ticks: tick,
    damageByUnit,
  };

  const finalStateHash = hashFinalState(
    `${input.seed}:${seedMix}`,
    tick,
    winner,
    context,
  );

  return {
    winner,
    durationTicks: tick,
    survivingUnits,
    events,
    statistics,
    playerDamage,
    finalStateHash,
  };
}
