import { hexDistance } from "../movement/hex-grid.js";
import { ABILITY_RECURSION_LIMIT } from "../simulation/constants.js";
import type { CombatContext } from "../simulation/context.js";
import type { CombatRuntimeUnit } from "../simulation/state.js";
import { chainDamage } from "../damage/chain.js";
import { dealDamage } from "../damage/deal-damage.js";
import { executeUnit } from "../damage/execute.js";
import { registerTriggerRunner } from "../effects/death.js";
import { applyDot } from "../effects/dot.js";
import { findDeadAlly, resurrectUnit } from "../effects/resurrect.js";
import { heal } from "../effects/heal.js";
import { applyShield } from "../effects/shield.js";
import { applyStatus } from "../effects/status.js";
import {
  adjacentEmptyHex,
  dashToward,
  knockbackFrom,
  teleportTo,
} from "../movement/forced.js";
import { createProjectile } from "../projectiles/create-projectile.js";
import { findTargets } from "../targeting/find-targets.js";
import {
  BUILTIN_ABILITY_HANDLERS,
  isCastingDisabled,
  type AbilityDefinition,
  type AbilityEffect,
} from "./definitions.js";
import { canCast, spendManaForCast } from "./mana.js";
import { resolveAmount } from "./resolve-amount.js";
import { summonUnit } from "./summon.js";
import { CHAIN_DEFAULTS } from "../simulation/constants.js";

export class CombatAbilityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CombatAbilityError";
  }
}

export function resolveAbilityDefinition(
  context: CombatContext,
  handlerId: string,
): AbilityDefinition {
  const configured = context.config?.abilityHandlers?.[handlerId];
  if (configured !== undefined) {
    return configured;
  }
  const builtin = BUILTIN_ABILITY_HANDLERS[handlerId];
  if (builtin !== undefined) {
    return builtin;
  }
  throw new CombatAbilityError(
    `Unknown ability handler '${handlerId}'. Content abilities must register a typed handler; combat will not substitute a generic effect.`,
  );
}

function executeEffect(
  context: CombatContext,
  source: CombatRuntimeUnit,
  effect: AbilityEffect,
): void {
  if (context.recursionDepth > ABILITY_RECURSION_LIMIT.value) {
    throw new CombatAbilityError("Ability effect recursion limit exceeded.");
  }

  switch (effect.kind) {
    case "deal_damage": {
      const amount = resolveAmount(source, effect.amount, effect.amountFrom);
      for (const target of findTargets(context, source, effect.target)) {
        dealDamage(context, {
          sourceId: source.instanceId,
          target,
          rawDamage: amount,
          damageType: effect.damageType,
        });
      }
      return;
    }
    case "heal": {
      const amount = resolveAmount(source, effect.amount, effect.amountFrom);
      for (const target of findTargets(context, source, effect.target)) {
        heal(context, { sourceId: source.instanceId, target, amount });
      }
      return;
    }
    case "shield": {
      const amount = resolveAmount(source, effect.amount, effect.amountFrom);
      for (const target of findTargets(context, source, effect.target)) {
        applyShield(context, {
          sourceId: source.instanceId,
          target,
          amount,
          durationTicks: effect.durationTicks,
        });
      }
      return;
    }
    case "apply_status": {
      for (const target of findTargets(context, source, effect.target)) {
        applyStatus(context, {
          sourceId: source.instanceId,
          target,
          kind: effect.status,
          durationTicks: effect.durationTicks,
        });
      }
      return;
    }
    case "apply_dot": {
      const amount = resolveAmount(source, effect.amount, effect.amountFrom);
      for (const target of findTargets(context, source, effect.target)) {
        applyDot(context, {
          sourceId: source.instanceId,
          target,
          damageType: effect.damageType,
          damagePerTick: amount,
          intervalTicks: effect.intervalTicks,
          durationTicks: effect.durationTicks,
        });
      }
      return;
    }
    case "dash": {
      const target = findTargets(context, source, effect.target)[0];
      if (target !== undefined) {
        dashToward(context, source, target.hex, effect.hexes);
      }
      return;
    }
    case "knockback": {
      for (const target of findTargets(context, source, effect.target)) {
        knockbackFrom(context, target, source.hex, effect.hexes);
      }
      return;
    }
    case "teleport": {
      if (effect.destination.kind === "hex") {
        teleportTo(context, source, effect.destination.hex);
        return;
      }
      const spec = effect.target ?? { kind: "current_target" as const };
      const target = findTargets(context, source, spec)[0];
      if (target === undefined) {
        return;
      }
      const destination = adjacentEmptyHex(context, target.hex, source);
      if (destination !== null) {
        teleportTo(context, source, destination);
      }
      return;
    }
    case "create_projectile": {
      const amount = resolveAmount(source, effect.amount, effect.amountFrom);
      for (const target of findTargets(context, source, effect.target)) {
        createProjectile(context, {
          source,
          target,
          rawDamage: amount,
          damageType: effect.damageType,
          origin: "ability",
        });
      }
      return;
    }
    case "summon": {
      const count = effect.count ?? 1;
      for (let index = 0; index < count; index += 1) {
        summonUnit(context, {
          source,
          championId: effect.championId,
        });
      }
      return;
    }
    case "chain": {
      const first =
        findTargets(context, source, { kind: "current_target" })[0] ??
        findTargets(context, source, { kind: "closest", filter: "enemies" })[0];
      if (first === undefined) {
        return;
      }
      chainDamage(context, {
        source,
        firstTarget: first,
        rawDamage: resolveAmount(source, effect.amount, effect.amountFrom),
        damageType: effect.damageType,
        bounces: effect.bounces,
        range: effect.range,
        falloffPercent: effect.falloffPercent ?? CHAIN_DEFAULTS.falloffPercent.value,
      });
      return;
    }
    case "execute": {
      for (const target of findTargets(context, source, effect.target)) {
        executeUnit(context, {
          sourceId: source.instanceId,
          target,
          healthPercent: effect.healthPercent,
        });
      }
      return;
    }
    case "resurrect": {
      const dead = findDeadAlly(context, source);
      if (dead !== null) {
        resurrectUnit(context, dead, effect.healthPercent, source.instanceId);
      }
      return;
    }
    default: {
      const exhaustive: never = effect;
      throw new CombatAbilityError(
        `Unsupported ability effect ${(exhaustive as AbilityEffect).kind}.`,
      );
    }
  }
}

export function tryCastAbility(
  context: CombatContext,
  unit: CombatRuntimeUnit,
): boolean {
  if (isCastingDisabled(unit.abilityHandlerId, unit.maxMana) || !canCast(unit, context.tick)) {
    return false;
  }
  if (unit.targetId === null) {
    return false;
  }
  const target = context.units.find((candidate) => candidate.instanceId === unit.targetId);
  if (target === undefined || !target.alive) {
    return false;
  }

  const definition = resolveAbilityDefinition(context, unit.abilityHandlerId);
  const range = definition.range ?? unit.attackRange;
  if (hexDistance(unit.hex, target.hex) > range) {
    return false;
  }

  spendManaForCast(context, unit);
  context.events.push({
    type: "ability_cast",
    tick: context.tick,
    unitId: unit.instanceId,
    targetId: target.instanceId,
    handlerId: definition.handlerId,
  });

  context.recursionDepth += 1;
  for (const effect of definition.effects) {
    if (!unit.alive) {
      break;
    }
    executeEffect(context, unit, effect);
  }
  context.recursionDepth -= 1;
  return true;
}

export function executeTriggerHandler(
  context: CombatContext,
  unit: CombatRuntimeUnit,
  handlerId: string,
): void {
  const definition = resolveAbilityDefinition(context, handlerId);
  for (const effect of definition.effects) {
    executeEffect(context, unit, effect);
  }
}

registerTriggerRunner(executeTriggerHandler);
