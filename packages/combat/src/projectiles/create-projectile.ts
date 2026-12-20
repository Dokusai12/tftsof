import { PROJECTILE_TRAVEL } from "../simulation/constants.js";
import type { CombatContext } from "../simulation/context.js";
import type { CombatRuntimeUnit, DamageType } from "../simulation/state.js";
import type { CombatProjectile } from "./types.js";

export interface CreateProjectileRequest {
  readonly source: CombatRuntimeUnit;
  readonly target: CombatRuntimeUnit;
  readonly rawDamage: number;
  readonly damageType: DamageType;
  readonly origin: CombatProjectile["origin"];
  readonly speedHexesPerTick?: number | undefined;
  readonly critical?: boolean | undefined;
}

export function createProjectile(
  context: CombatContext,
  request: CreateProjectileRequest,
): CombatProjectile {
  context.nextProjectileSeq += 1;
  const projectile: CombatProjectile = {
    id: `proj-${context.nextProjectileSeq}`,
    sourceId: request.source.instanceId,
    targetId: request.target.instanceId,
    hex: { q: request.source.hex.q, r: request.source.hex.r },
    damageType: request.damageType,
    rawDamage: Math.max(0, Math.trunc(request.rawDamage)),
    speedHexesPerTick:
      request.speedHexesPerTick ?? PROJECTILE_TRAVEL.speedHexesPerTick.value,
    origin: request.origin,
    critical: request.critical === true,
  };
  context.projectiles.push(projectile);
  context.events.push({
    type: "projectile_created",
    tick: context.tick,
    projectileId: projectile.id,
    sourceId: projectile.sourceId,
    targetId: projectile.targetId,
    origin: projectile.origin,
    damageType: projectile.damageType,
    rawDamage: projectile.rawDamage,
  });
  return projectile;
}

