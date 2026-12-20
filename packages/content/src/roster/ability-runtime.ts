import type {
  AbilityCastInput,
  AbilityEffect,
  AbilityResolution,
  AbilityUnitView,
} from "./types.js";

export function starScale(starLevel: 1 | 2 | 3): number {
  if (starLevel === 1) {
    return 1;
  }
  if (starLevel === 2) {
    return 1.5;
  }
  return 2.25;
}

export function scaled(amount: number, starLevel: 1 | 2 | 3): number {
  return Math.round(amount * starScale(starLevel));
}

export function requireCaster(input: AbilityCastInput): AbilityUnitView {
  const caster = input.units.find((unit) => unit.instanceId === input.casterInstanceId);
  if (caster === undefined || !caster.alive) {
    throw new Error(`Ability caster '${input.casterInstanceId}' is missing or dead.`);
  }
  return caster;
}

export function livingAllies(input: AbilityCastInput, caster: AbilityUnitView): AbilityUnitView[] {
  return input.units
    .filter((unit) => unit.alive && unit.team === caster.team && unit.instanceId !== caster.instanceId)
    .sort((left, right) => left.instanceId.localeCompare(right.instanceId));
}

export function livingEnemies(input: AbilityCastInput, caster: AbilityUnitView): AbilityUnitView[] {
  return input.units
    .filter((unit) => unit.alive && unit.team !== caster.team)
    .sort((left, right) => left.instanceId.localeCompare(right.instanceId));
}

export function hexDistance(
  left: Pick<AbilityUnitView, "hexQ" | "hexR">,
  right: Pick<AbilityUnitView, "hexQ" | "hexR">,
): number {
  const dq = left.hexQ - right.hexQ;
  const dr = left.hexR - right.hexR;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}

export function nearestEnemy(input: AbilityCastInput, caster: AbilityUnitView): AbilityUnitView | undefined {
  return [...livingEnemies(input, caster)].sort((left, right) => {
    const distanceDelta = hexDistance(caster, left) - hexDistance(caster, right);
    if (distanceDelta !== 0) {
      return distanceDelta;
    }
    return left.instanceId.localeCompare(right.instanceId);
  })[0];
}

export function farthestEnemy(input: AbilityCastInput, caster: AbilityUnitView): AbilityUnitView | undefined {
  return [...livingEnemies(input, caster)].sort((left, right) => {
    const distanceDelta = hexDistance(caster, right) - hexDistance(caster, left);
    if (distanceDelta !== 0) {
      return distanceDelta;
    }
    return left.instanceId.localeCompare(right.instanceId);
  })[0];
}

export function lowestHealthAlly(
  input: AbilityCastInput,
  caster: AbilityUnitView,
  includeSelf: boolean,
): AbilityUnitView | undefined {
  const pool = includeSelf
    ? [caster, ...livingAllies(input, caster)]
    : livingAllies(input, caster);
  return [...pool].sort((left, right) => {
    const healthDelta = left.currentHealth - right.currentHealth;
    if (healthDelta !== 0) {
      return healthDelta;
    }
    return left.instanceId.localeCompare(right.instanceId);
  })[0];
}

export function lowestHealthEnemy(
  input: AbilityCastInput,
  caster: AbilityUnitView,
): AbilityUnitView | undefined {
  return [...livingEnemies(input, caster)].sort((left, right) => {
    const healthDelta = left.currentHealth - right.currentHealth;
    if (healthDelta !== 0) {
      return healthDelta;
    }
    return left.instanceId.localeCompare(right.instanceId);
  })[0];
}

export function highestAttackDamageEnemy(
  input: AbilityCastInput,
  caster: AbilityUnitView,
): AbilityUnitView | undefined {
  return [...livingEnemies(input, caster)].sort((left, right) => {
    const damageDelta = right.attackDamage - left.attackDamage;
    if (damageDelta !== 0) {
      return damageDelta;
    }
    return left.instanceId.localeCompare(right.instanceId);
  })[0];
}

export function adjacentUnits(
  origin: AbilityUnitView,
  units: readonly AbilityUnitView[],
): AbilityUnitView[] {
  return units.filter((unit) => unit.alive && hexDistance(origin, unit) === 1);
}

export function resolution(handlerId: string, effects: readonly AbilityEffect[]): AbilityResolution {
  return { handlerId, effects };
}

export function emptyIfMissing(
  handlerId: string,
  target: AbilityUnitView | undefined,
  effects: readonly AbilityEffect[],
): AbilityResolution {
  if (target === undefined) {
    return resolution(handlerId, []);
  }
  return resolution(handlerId, effects);
}
