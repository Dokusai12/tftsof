import type { UnitInstanceId } from "@cinderwell/protocol";

import type { CombatContext } from "../simulation/context.js";
import { scaleReceivedSupport } from "../simulation/overtime.js";
import type { CombatRuntimeUnit } from "../simulation/state.js";

export interface HealRequest {
  readonly sourceId: UnitInstanceId;
  readonly target: CombatRuntimeUnit;
  readonly amount: number;
}

export interface HealResult {
  readonly requested: number;
  readonly applied: number;
  readonly remainingHealth: number;
}

export function heal(context: CombatContext, request: HealRequest): HealResult {
  const requested = scaleReceivedSupport(
    context,
    Math.max(0, Math.trunc(request.amount)),
  );
  if (!request.target.alive || requested === 0) {
    return {
      requested,
      applied: 0,
      remainingHealth: request.target.health,
    };
  }
  const missing = Math.max(0, request.target.maxHealth - request.target.health);
  const applied = Math.min(missing, requested);
  request.target.health += applied;
  context.events.push({
    type: "heal_applied",
    tick: context.tick,
    sourceId: request.sourceId,
    targetId: request.target.instanceId,
    requested,
    applied,
    remainingHealth: request.target.health,
  });
  return {
    requested,
    applied,
    remainingHealth: request.target.health,
  };
}
