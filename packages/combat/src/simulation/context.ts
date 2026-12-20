import type { UnitInstanceId } from "@cinderwell/protocol";

import type { CombatBoardBounds } from "../movement/hex-grid.js";
import type { CombatProjectile } from "../projectiles/types.js";
import type { CombatEvent } from "./events.js";
import type { CombatSimulationConfig } from "./profiles.js";
import type { CombatSeededRng } from "./rng.js";
import type { CombatRuntimeUnit, PendingResurrection } from "./state.js";

export interface CombatContext {
  tick: number;
  units: CombatRuntimeUnit[];
  projectiles: CombatProjectile[];
  events: CombatEvent[];
  damageByUnit: Record<string, number>;
  rng: CombatSeededRng;
  bounds: CombatBoardBounds;
  config: CombatSimulationConfig | undefined;
  nextProjectileSeq: number;
  nextSummonSeq: number;
  nextEffectSeq: number;
  recursionDepth: number;
  overtimeStacks: number;
  pendingResurrections: PendingResurrection[];
}

export function recordDamage(
  context: CombatContext,
  sourceId: UnitInstanceId,
  amount: number,
): void {
  if (amount <= 0) {
    return;
  }
  context.damageByUnit[sourceId] = (context.damageByUnit[sourceId] ?? 0) + amount;
}

export function findUnit(
  context: CombatContext,
  unitId: UnitInstanceId,
): CombatRuntimeUnit | undefined {
  return context.units.find((unit) => unit.instanceId === unitId);
}
