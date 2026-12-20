import type { UnitInstanceId } from "@cinderwell/protocol";

import { finalizeDeath } from "../effects/death.js";
import type { CombatContext } from "../simulation/context.js";
import { isDamageImmune, type CombatRuntimeUnit } from "../simulation/state.js";

export interface ExecuteRequest {
  readonly sourceId: UnitInstanceId;
  readonly target: CombatRuntimeUnit;
  readonly healthPercent: number;
}

export function executeUnit(context: CombatContext, request: ExecuteRequest): boolean {
  if (!request.target.alive) {
    return false;
  }
  if (isDamageImmune(request.target, context.tick)) {
    context.events.push({
      type: "damage_blocked",
      tick: context.tick,
      sourceId: request.sourceId,
      targetId: request.target.instanceId,
      rawDamage: request.target.health,
      reason: "damage_immune",
    });
    return false;
  }

  const threshold = Math.max(0, Math.min(100, Math.trunc(request.healthPercent)));
  const currentPercent = Math.floor((request.target.health * 100) / request.target.maxHealth);
  if (currentPercent > threshold) {
    context.events.push({
      type: "execute_failed",
      tick: context.tick,
      sourceId: request.sourceId,
      targetId: request.target.instanceId,
      healthPercent: currentPercent,
      threshold,
    });
    return false;
  }

  finalizeDeath(context, request.target, request.sourceId, "execute");
  return true;
}
