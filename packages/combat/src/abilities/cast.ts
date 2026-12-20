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
  isCombatApplicableContentEffect,
  type ContentAbilityCastInput,
  type ContentAbilityEffect,
  type ContentAbilityHandler,
} from "./content-handlers.js";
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

function starLevelOf(unit: CombatRuntimeUnit): 1 | 2 | 3 {
  if (unit.starLevel >= 3) {
    return 3;
  }
  if (unit.starLevel >= 2) {
    return 2;
  }
  return 1;
}

function contentCastInput(
  context: CombatContext,
  caster: CombatRuntimeUnit,
): ContentAbilityCastInput {
  return {
    casterInstanceId: caster.instanceId,
    starLevel: starLevelOf(caster),
    units: context.units.map((unit) => ({
      instanceId: unit.instanceId,
      team: unit.team === caster.team ? "ally" : "enemy",
      currentHealth: unit.health,
      maxHealth: unit.maxHealth,
      hexQ: unit.hex.q,
      hexR: unit.hex.r,
      attackDamage: unit.attackDamage,
      armor: unit.armor,
      alive: unit.alive,
    })),
  };
}

function livingTarget(context: CombatContext, targetId: string): CombatRuntimeUnit | undefined {
  const target = context.units.find((candidate) => candidate.instanceId === targetId);
  if (target === undefined || !target.alive) {
    return undefined;
  }
  return target;
}

function executeContentEffect(
  context: CombatContext,
  source: CombatRuntimeUnit,
  effect: ContentAbilityEffect,
): void {
  if (context.recursionDepth > ABILITY_RECURSION_LIMIT.value) {
    throw new CombatAbilityError("Ability effect recursion limit exceeded.");
  }
  if (!isCombatApplicableContentEffect(effect.kind)) {
    throw new CombatAbilityError(
      `Content ability effect '${effect.kind}' is not applied by combat. The handler was not substituted with a generic effect.`,
    );
  }

  switch (effect.kind) {
    case "damage": {
      if (!("targetId" in effect) || typeof effect.targetId !== "string" || typeof effect.amount !== "number") {
        throw new CombatAbilityError("Content damage effect is missing a target or amount.");
      }
      const target = livingTarget(context, effect.targetId);
      if (target === undefined) {
        return;
      }
      const damageType =
        effect.damageType === "physical" || effect.damageType === "magic" || effect.damageType === "true"
          ? effect.damageType
          : "physical";
      dealDamage(context, {
        sourceId: source.instanceId,
        target,
        rawDamage: effect.amount,
        damageType,
      });
      return;
    }
    case "heal": {
      if (!("targetId" in effect) || typeof effect.targetId !== "string" || typeof effect.amount !== "number") {
        throw new CombatAbilityError("Content heal effect is missing a target or amount.");
      }
      const target = livingTarget(context, effect.targetId);
      if (target === undefined) {
        return;
      }
      heal(context, { sourceId: source.instanceId, target, amount: effect.amount });
      return;
    }
    case "shield": {
      if (!("targetId" in effect) || typeof effect.targetId !== "string" || typeof effect.amount !== "number") {
        throw new CombatAbilityError("Content shield effect is missing a target or amount.");
      }
      const target = livingTarget(context, effect.targetId);
      if (target === undefined) {
        return;
      }
      applyShield(context, {
        sourceId: source.instanceId,
        target,
        amount: effect.amount,
        durationTicks: typeof effect.durationTicks === "number" ? effect.durationTicks : undefined,
      });
      return;
    }
    case "stun": {
      if (!("targetId" in effect) || typeof effect.targetId !== "string" || typeof effect.durationTicks !== "number") {
        throw new CombatAbilityError("Content stun effect is missing a target or duration.");
      }
      const target = livingTarget(context, effect.targetId);
      if (target === undefined) {
        return;
      }
      applyStatus(context, {
        sourceId: source.instanceId,
        target,
        kind: "stun",
        durationTicks: effect.durationTicks,
      });
      return;
    }
    case "summon": {
      const count = "count" in effect && typeof effect.count === "number" ? Math.max(1, Math.trunc(effect.count)) : 1;
      const championId = "summonId" in effect && typeof effect.summonId === "string" ? effect.summonId : undefined;
      for (let index = 0; index < count; index += 1) {
        summonUnit(context, {
          source,
          championId,
        });
      }
      return;
    }
    case "dash": {
      if (!("destQ" in effect) || typeof effect.destQ !== "number" || typeof effect.destR !== "number") {
        throw new CombatAbilityError("Content dash effect is missing a destination.");
      }
      teleportTo(context, source, { q: effect.destQ, r: effect.destR });
      return;
    }
    case "knockback": {
      if (!("targetId" in effect) || typeof effect.targetId !== "string") {
        throw new CombatAbilityError("Content knockback effect is missing a target.");
      }
      const target = livingTarget(context, effect.targetId);
      if (target === undefined) {
        return;
      }
      const hexes = "hexes" in effect && typeof effect.hexes === "number" ? effect.hexes : 1;
      knockbackFrom(context, target, source.hex, hexes);
      return;
    }
    case "untargetable": {
      if (!("targetId" in effect) || typeof effect.targetId !== "string" || typeof effect.durationTicks !== "number") {
        throw new CombatAbilityError("Content untargetable effect is missing a target or duration.");
      }
      const target = livingTarget(context, effect.targetId);
      if (target === undefined) {
        return;
      }
      applyStatus(context, {
        sourceId: source.instanceId,
        target,
        kind: "untargetable",
        durationTicks: effect.durationTicks,
      });
      return;
    }
    default: {
      throw new CombatAbilityError(`Unsupported content ability effect '${effect.kind}'.`);
    }
  }
}

function tryCastContentAbility(
  context: CombatContext,
  unit: CombatRuntimeUnit,
  target: CombatRuntimeUnit,
  handler: ContentAbilityHandler,
): boolean {
  if (hexDistance(unit.hex, target.hex) > unit.attackRange) {
    return false;
  }

  spendManaForCast(context, unit);
  context.events.push({
    type: "ability_cast",
    tick: context.tick,
    unitId: unit.instanceId,
    targetId: target.instanceId,
    handlerId: unit.abilityHandlerId,
  });

  context.recursionDepth += 1;
  const resolution = handler(contentCastInput(context, unit));
  for (const effect of resolution.effects) {
    if (!unit.alive) {
      break;
    }
    executeContentEffect(context, unit, effect);
  }
  context.recursionDepth -= 1;
  return true;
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

  const contentHandler = context.config?.contentAbilityHandlers?.[unit.abilityHandlerId];
  if (contentHandler !== undefined) {
    return tryCastContentAbility(context, unit, target, contentHandler);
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
