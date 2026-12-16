import type { UnitInstanceId } from "@cinderwell/protocol";

import type { CombatContext } from "../simulation/context.js";
import type { CombatRuntimeUnit, StatusKind } from "../simulation/state.js";

export interface ApplyStatusRequest {
  readonly sourceId: UnitInstanceId;
  readonly target: CombatRuntimeUnit;
  readonly kind: StatusKind;
  readonly durationTicks: number;
}

export function applyStatus(context: CombatContext, request: ApplyStatusRequest): void {
  const durationTicks = Math.trunc(request.durationTicks);
  if (!request.target.alive || durationTicks <= 0) {
    return;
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
    const remaining = [];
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
