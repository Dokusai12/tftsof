import type { UnitInstanceId } from "@cinderwell/protocol";

import { mitigatePhysicalDamage } from "../damage/physical.js";
import { applyMove, chooseMoveStep, inAttackRange } from "../movement/step.js";
import { acquireTarget, compareUnitIds } from "../targeting/acquire-target.js";
import {
  COMBAT_TICK_CAP,
  PLAYER_DAMAGE_PLACEHOLDER,
} from "./constants.js";
import {
  combatInputSchema,
  type CombatInput,
  type CombatResult,
  type CombatStatistics,
} from "./contracts.js";
import type { CombatEvent } from "./events.js";
import { hashCombatState } from "./hash.js";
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
import { toSnapshot, type CombatRuntimeUnit, type CombatTeam } from "./state.js";

export class CombatSimulationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CombatSimulationError";
  }
}

function livingCount(units: readonly CombatRuntimeUnit[], team: CombatTeam): number {
  return units.filter((unit) => unit.alive && unit.team === team).length;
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

function recordDamage(
  damageByUnit: Record<string, number>,
  sourceId: UnitInstanceId,
  amount: number,
): void {
  damageByUnit[sourceId] = (damageByUnit[sourceId] ?? 0) + amount;
}

function hashFinalState(
  seed: string,
  tick: number,
  winner: CombatResult["winner"],
  units: readonly CombatRuntimeUnit[],
): string {
  const snapshot = {
    seed,
    tick,
    winner,
    units: [...units]
      .sort((left, right) => compareUnitIds(left.instanceId, right.instanceId))
      .map((unit) => ({
        instanceId: unit.instanceId,
        team: unit.team,
        alive: unit.alive,
        health: unit.health,
        hex: unit.hex,
        targetId: unit.targetId,
      })),
  };
  return hashCombatState(snapshot);
}

function determineWinner(
  units: readonly CombatRuntimeUnit[],
): CombatResult["winner"] | null {
  const attackers = livingCount(units, "attacker");
  const defenders = livingCount(units, "defender");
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

/**
 * Deterministic combat loop. Identical seed, CombatInput, and config reproduce
 * the same finalStateHash. CombatInput itself is the frozen Wave 0 contract and
 * does not carry unit stats; stats come from labelled defaults or config overrides.
 */
export function simulateCombat(
  rawInput: CombatInput,
  rawConfig?: CombatSimulationConfig,
): CombatResult {
  const input = combatInputSchema.parse(rawInput);
  const config =
    rawConfig === undefined
      ? undefined
      : combatSimulationConfigSchema.parse(rawConfig);

  const tickCap = config?.tickCap ?? COMBAT_TICK_CAP.value;
  const rng = createCombatRng(input.seed);
  const bounds = combatBounds();
  const units = spawnCombatUnits(input, config);
  const events: CombatEvent[] = [];
  const damageByUnit: Record<string, number> = {};

  events.push({
    type: "combat_started",
    tick: 0,
    seed: input.seed,
  });

  let tick = 0;
  let winner = determineWinner(units);
  let endReason: "elimination" | "tick_cap" | "empty_start" =
    winner === null ? "elimination" : "empty_start";

  while (winner === null && tick < tickCap) {
    tick += 1;

    const actors = livingUnits(units).sort((left, right) =>
      compareUnitIds(left.instanceId, right.instanceId),
    );

    for (const unit of actors) {
      if (!unit.alive) {
        continue;
      }

      const target = acquireTarget(unit, units);
      if (target === null) {
        unit.targetId = null;
        continue;
      }

      if (unit.targetId !== target.instanceId) {
        unit.targetId = target.instanceId;
        events.push({
          type: "target_acquired",
          tick,
          unitId: unit.instanceId,
          targetId: target.instanceId,
        });
      }

      if (inAttackRange(unit, target)) {
        if (tick < unit.nextAttackTick) {
          continue;
        }

        const damage = mitigatePhysicalDamage({
          rawDamage: unit.attackDamage,
          armor: target.armor,
        });
        events.push({
          type: "basic_attack",
          tick,
          attackerId: unit.instanceId,
          targetId: target.instanceId,
        });
        target.health -= damage.mitigatedDamage;
        recordDamage(damageByUnit, unit.instanceId, damage.mitigatedDamage);
        events.push({
          type: "damage_applied",
          tick,
          sourceId: unit.instanceId,
          targetId: target.instanceId,
          rawDamage: damage.rawDamage,
          armor: damage.armor,
          mitigatedDamage: damage.mitigatedDamage,
          remainingHealth: Math.max(0, target.health),
          damageType: "physical",
          formulaStatus: damage.formulaStatus,
        });
        unit.nextAttackTick = tick + unit.attackIntervalTicks;

        if (target.health <= 0) {
          target.health = 0;
          target.alive = false;
          target.targetId = null;
          events.push({
            type: "unit_died",
            tick,
            unitId: target.instanceId,
            killerId: unit.instanceId,
          });
        }
        continue;
      }

      if (tick < unit.nextMoveTick) {
        continue;
      }

      const step = chooseMoveStep(unit, target, units, bounds);
      if (step === null) {
        unit.nextMoveTick = tick + 1;
        continue;
      }

      const occupied = occupancyMap(units);
      const occupant = occupied.get(`${step.q},${step.r}`);
      if (occupant !== undefined && occupant.instanceId !== unit.instanceId) {
        unit.nextMoveTick = tick + 1;
        continue;
      }

      const from = applyMove(unit, step);
      unit.nextMoveTick = tick + unit.moveIntervalTicks;
      events.push({
        type: "unit_moved",
        tick,
        unitId: unit.instanceId,
        from,
        to: { q: step.q, r: step.r },
      });
    }

    winner = determineWinner(units);
    if (winner !== null) {
      endReason = "elimination";
    }
  }

  if (winner === null) {
    winner = "draw";
    endReason = "tick_cap";
  }

  // Mix one RNG sample into the hash input so the seed is consumed even though
  // current targeting uses deterministic tie-breaks rather than random choice.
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
    units,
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
