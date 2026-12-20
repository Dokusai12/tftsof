import type { AxialCoord } from "@cinderwell/protocol";

import { dealDamage } from "../damage/deal-damage.js";
import { hexDistance, neighbors, type CombatBoardBounds } from "../movement/hex-grid.js";
import { findUnit, type CombatContext } from "../simulation/context.js";
import type { CombatProjectile } from "./types.js";

function stepToward(
  from: AxialCoord,
  to: AxialCoord,
  bounds: CombatBoardBounds,
): AxialCoord {
  if (hexDistance(from, to) === 0) {
    return { q: from.q, r: from.r };
  }
  const options = neighbors(from, bounds);
  options.sort((left, right) => {
    const distanceDelta = hexDistance(left, to) - hexDistance(right, to);
    if (distanceDelta !== 0) {
      return distanceDelta;
    }
    if (left.q !== right.q) {
      return left.q - right.q;
    }
    return left.r - right.r;
  });
  const next = options[0];
  return next === undefined ? { q: from.q, r: from.r } : { q: next.q, r: next.r };
}

export function advanceProjectiles(context: CombatContext): void {
  const remaining: CombatProjectile[] = [];
  const ordered = [...context.projectiles].sort((left, right) => {
    if (left.id < right.id) {
      return -1;
    }
    if (left.id > right.id) {
      return 1;
    }
    return 0;
  });

  for (const projectile of ordered) {
    const target = findUnit(context, projectile.targetId);
    if (target === undefined || !target.alive) {
      context.events.push({
        type: "projectile_fizzled",
        tick: context.tick,
        projectileId: projectile.id,
        targetId: projectile.targetId,
        reason: "target_unavailable",
      });
      continue;
    }

    let travelled = 0;
    while (
      travelled < projectile.speedHexesPerTick &&
      hexDistance(projectile.hex, target.hex) > 0
    ) {
      projectile.hex = stepToward(projectile.hex, target.hex, context.bounds);
      travelled += 1;
    }

    if (hexDistance(projectile.hex, target.hex) > 0) {
      remaining.push(projectile);
      context.events.push({
        type: "projectile_moved",
        tick: context.tick,
        projectileId: projectile.id,
        hex: { q: projectile.hex.q, r: projectile.hex.r },
        targetId: projectile.targetId,
      });
      continue;
    }

    dealDamage(context, {
      sourceId: projectile.sourceId,
      target,
      rawDamage: projectile.rawDamage,
      damageType: projectile.damageType,
      critical: projectile.critical,
    });
    context.events.push({
      type: "projectile_hit",
      tick: context.tick,
      projectileId: projectile.id,
      sourceId: projectile.sourceId,
      targetId: projectile.targetId,
    });
  }

  remaining.sort((left, right) => {
    if (left.id < right.id) {
      return -1;
    }
    if (left.id > right.id) {
      return 1;
    }
    return 0;
  });
  context.projectiles = remaining;
}
