import type {
  ItemEffect,
  ItemEffectInput,
  ItemHandler,
  ItemResolution,
  ItemStat,
  ItemUnitView,
} from "./types.js";

export function resolution(handlerId: string, effects: readonly ItemEffect[]): ItemResolution {
  return { handlerId, effects };
}

export function requireHolder(input: ItemEffectInput): ItemUnitView {
  const holder = input.units.find((unit) => unit.instanceId === input.holderInstanceId);
  if (holder === undefined) {
    throw new Error(`Item holder '${input.holderInstanceId}' is missing.`);
  }
  return holder;
}

export function hexDistance(
  left: Pick<ItemUnitView, "hexQ" | "hexR">,
  right: Pick<ItemUnitView, "hexQ" | "hexR">,
): number {
  const dq = left.hexQ - right.hexQ;
  const dr = left.hexR - right.hexR;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}

export function livingEnemies(input: ItemEffectInput, holder: ItemUnitView): ItemUnitView[] {
  return input.units
    .filter((unit) => unit.alive && unit.team !== holder.team)
    .sort((left, right) => left.instanceId.localeCompare(right.instanceId));
}

export function livingAllies(input: ItemEffectInput, holder: ItemUnitView): ItemUnitView[] {
  return input.units
    .filter((unit) => unit.alive && unit.team === holder.team && unit.instanceId !== holder.instanceId)
    .sort((left, right) => left.instanceId.localeCompare(right.instanceId));
}

export function nearestEnemy(input: ItemEffectInput, holder: ItemUnitView): ItemUnitView | undefined {
  return livingEnemies(input, holder)
    .slice()
    .sort((left, right) => {
      const distance = hexDistance(holder, left) - hexDistance(holder, right);
      if (distance !== 0) {
        return distance;
      }
      return left.instanceId.localeCompare(right.instanceId);
    })[0];
}

export function farthestEnemy(input: ItemEffectInput, holder: ItemUnitView): ItemUnitView | undefined {
  return livingEnemies(input, holder)
    .slice()
    .sort((left, right) => {
      const distance = hexDistance(holder, right) - hexDistance(holder, left);
      if (distance !== 0) {
        return distance;
      }
      return left.instanceId.localeCompare(right.instanceId);
    })[0];
}

export function lowestHealthAlly(input: ItemEffectInput, holder: ItemUnitView): ItemUnitView {
  const candidates = [holder, ...livingAllies(input, holder)].filter((unit) => unit.alive);
  const sorted = candidates.slice().sort((left, right) => {
    const health = left.currentHealth - right.currentHealth;
    if (health !== 0) {
      return health;
    }
    return left.instanceId.localeCompare(right.instanceId);
  });
  const chosen = sorted[0];
  if (chosen === undefined) {
    return holder;
  }
  return chosen;
}

export function stat(
  targetId: string,
  itemStat: ItemStat,
  delta: number,
  durationTicks = 9999,
): ItemEffect {
  return { kind: "modify_stat", targetId, stat: itemStat, delta, durationTicks };
}

export function onlyTriggers(
  handlerId: string,
  triggers: readonly ItemEffectInput["trigger"][],
  apply: (input: ItemEffectInput, holder: ItemUnitView) => readonly ItemEffect[],
): ItemHandler {
  return (input) => {
    if (!triggers.includes(input.trigger)) {
      return resolution(handlerId, []);
    }
    const holder = requireHolder(input);
    if (!holder.alive && input.trigger !== "death") {
      return resolution(handlerId, []);
    }
    return resolution(handlerId, apply(input, holder));
  };
}
