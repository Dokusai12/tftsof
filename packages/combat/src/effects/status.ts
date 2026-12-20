import type { UnitInstanceId } from "@cinderwell/protocol";

import type { CombatContext } from "../simulation/context.js";
import { scaleCrowdControlDuration } from "../simulation/overtime.js";
import {
  isCrowdControlImmune,
  type CombatRuntimeUnit,
  type CombatStatus,
  type StatusKind,
} from "../simulation/state.js";

export interface ApplyStatusRequest {
  readonly sourceId: UnitInstanceId;
  readonly target: CombatRuntimeUnit;
  readonly kind: StatusKind;
  readonly durationTicks: number;
}

export function applyStatus(context: CombatContext, request: ApplyStatusRequest): void {
  let durationTicks = Math.trunc(request.durationTicks);
  if (!request.target.alive || durationTicks <= 0) {
    return;
  }

  if (request.kind === "stun") {
    if (isCrowdControlImmune(request.target, context.tick)) {
      context.events.push({
        type: "status_blocked",
        tick: context.tick,
        sourceId: request.sourceId,
        targetId: request.target.instanceId,
        status: request.kind,
        reason: "crowd_control_immune",
      });
      return;
    }
    durationTicks = scaleCrowdControlDuration(context, durationTicks);
  }

  const untilTick = context.tick + durationTicks;
  const existing = request.target.statuses.find((status) => status.kind === request.kind);
  if (existing !== undefined) {
    existing.untilTick = Math.max(existing.untilTick, untilTick);
  } else {
    request.target.statuses.push({
      kind: request.kind,
      sourceId: request.sourceId,
      appliedTick: context.tick,
      untilTick,
    });
  }

  context.events.push({
    type: "status_applied",
    tick: context.tick,
    sourceId: request.sourceId,
    targetId: request.target.instanceId,
    status: request.kind,
    untilTick,
  });
}

export function expireStatuses(context: CombatContext): void {
  for (const unit of context.units) {
    const remaining: CombatStatus[] = [];
    for (const status of unit.statuses) {
      if (context.tick < status.untilTick && unit.alive) {
        remaining.push(status);
        continue;
      }
      context.events.push({
        type: "status_expired",
        tick: context.tick,
        unitId: unit.instanceId,
        status: status.kind,
      });
    }
    unit.statuses = remaining;
  }
}
