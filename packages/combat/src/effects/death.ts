import type { UnitInstanceId } from "@cinderwell/protocol";

import { ABILITY_RECURSION_LIMIT } from "../simulation/constants.js";
import { findUnit, type CombatContext } from "../simulation/context.js";
import type { CombatRuntimeUnit } from "../simulation/state.js";

type TriggerRunner = (
  context: CombatContext,
  unit: CombatRuntimeUnit,
  handlerId: string,
) => void;

let runCombatTrigger: TriggerRunner | null = null;

export function registerTriggerRunner(runner: TriggerRunner): void {
  runCombatTrigger = runner;
}

export function livingOrPendingCount(
  context: CombatContext,
  team: CombatRuntimeUnit["team"],
): number {
  const living = context.units.filter((unit) => unit.alive && unit.team === team).length;
  const pending = context.pendingResurrections.filter((entry) => {
    const unit = findUnit(context, entry.unitId);
    return unit !== undefined && unit.team === team;
  }).length;
  return living + pending;
}

function runHandler(
  context: CombatContext,
  unit: CombatRuntimeUnit,
  handlerId: string | null,
  trigger: "death" | "kill",
): void {
  if (handlerId === null) {
    return;
  }
  if (runCombatTrigger === null) {
    throw new Error("Combat trigger runner is not registered.");
  }
  if (context.recursionDepth >= ABILITY_RECURSION_LIMIT.value) {
    context.events.push({
      type: "trigger_skipped",
      tick: context.tick,
      unitId: unit.instanceId,
      handlerId,
      trigger,
      reason: "recursion_limit",
    });
    return;
  }

  context.events.push({
    type: "trigger_fired",
    tick: context.tick,
    unitId: unit.instanceId,
    handlerId,
    trigger,
  });

  context.recursionDepth += 1;
  runCombatTrigger(context, unit, handlerId);
  context.recursionDepth -= 1;
}

export function finalizeDeath(
  context: CombatContext,
  target: CombatRuntimeUnit,
  killerId: UnitInstanceId | null,
  cause: "damage" | "execute",
): void {
  target.health = 0;
  target.alive = false;
  target.targetId = null;
  target.shields = [];
  target.statuses = [];
  target.dots = [];
  target.windup = null;

  if (cause === "execute") {
    context.events.push({
      type: "unit_executed",
      tick: context.tick,
      unitId: target.instanceId,
      killerId,
    });
  }

  context.events.push({
    type: "unit_died",
    tick: context.tick,
    unitId: target.instanceId,
    killerId,
  });

  if (target.resurrectCharges > 0) {
    target.resurrectCharges -= 1;
    const atTick = context.tick + Math.max(1, target.resurrectDelayTicks);
    context.pendingResurrections.push({
      unitId: target.instanceId,
      atTick,
      healthPercent: target.resurrectHealthPercent,
    });
    context.events.push({
      type: "resurrection_queued",
      tick: context.tick,
      unitId: target.instanceId,
      atTick,
      remainingCharges: target.resurrectCharges,
    });
  }

  runHandler(context, target, target.onDeathHandlerId, "death");

  if (killerId !== null) {
    const killer = findUnit(context, killerId);
    if (killer !== undefined) {
      runHandler(context, killer, killer.onKillHandlerId, "kill");
    }
  }
}
