import type { CombatResult, CombatUnitSnapshot } from "@cinderwell/combat";

import { cloneJson } from "../hash.js";
import type { CombatAmountByUnit, CombatInspection } from "./inspection-types.js";

const HEALING_EVENT_TYPES = new Set(["healing_applied", "heal_applied", "unit_healed"]);

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }
  return value as Record<string, unknown>;
}

function readString(record: Record<string, unknown>, keys: readonly string[]): string | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.length > 0) {
      return value;
    }
  }
  return null;
}

function readFiniteNumber(record: Record<string, unknown>, keys: readonly string[]): number | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }
  }
  return null;
}

function addAmount(target: Map<string, number>, unitId: string, amount: number): void {
  target.set(unitId, (target.get(unitId) ?? 0) + amount);
}

function sortedAmounts(amounts: ReadonlyMap<string, number>): CombatAmountByUnit[] {
  return [...amounts.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([unitId, amount]) => ({ unitId, amount }));
}

function sumAmounts(amounts: readonly CombatAmountByUnit[]): number {
  return amounts.reduce((total, entry) => total + entry.amount, 0);
}

function seedFromEvents(events: readonly unknown[], fallback: string): string {
  for (const event of events) {
    const record = asRecord(event);
    if (record === null) {
      continue;
    }
    if (record["type"] === "combat_started") {
      const seed = readString(record, ["seed"]);
      if (seed !== null) {
        return seed;
      }
    }
  }
  return fallback;
}

function damageFromEvents(events: readonly unknown[]): Map<string, number> {
  const damage = new Map<string, number>();
  for (const event of events) {
    const record = asRecord(event);
    if (record === null || record["type"] !== "damage_applied") {
      continue;
    }
    const sourceId = readString(record, ["sourceId", "attackerId", "unitId"]);
    const amount = readFiniteNumber(record, ["mitigatedDamage", "damage", "amount"]);
    if (sourceId === null || amount === null) {
      continue;
    }
    addAmount(damage, sourceId, amount);
  }
  return damage;
}

function damageFromStatistics(result: CombatResult): Map<string, number> {
  const damage = new Map<string, number>();
  for (const [unitId, amount] of Object.entries(result.statistics.damageByUnit)) {
    if (Number.isFinite(amount)) {
      damage.set(unitId, amount);
    }
  }
  return damage;
}

function healingFromEvents(events: readonly unknown[]): Map<string, number> {
  const healing = new Map<string, number>();
  for (const event of events) {
    const record = asRecord(event);
    if (record === null) {
      continue;
    }
    const type = record["type"];
    if (typeof type !== "string" || !HEALING_EVENT_TYPES.has(type)) {
      continue;
    }
    const sourceId = readString(record, ["sourceId", "healerId", "unitId"]);
    const amount = readFiniteNumber(record, ["amount", "healing", "healed", "mitigatedHealing"]);
    if (sourceId === null || amount === null) {
      continue;
    }
    addAmount(healing, sourceId, amount);
  }
  return healing;
}

export function inspectCombatResult(
  combatId: string,
  result: CombatResult,
  seedFallback: string,
): CombatInspection {
  const cloned = cloneJson(result);
  const eventDamage = damageFromEvents(cloned.events);
  const damageMap = eventDamage.size > 0 ? eventDamage : damageFromStatistics(cloned);
  const healingMap = healingFromEvents(cloned.events);
  const damageDealt = sortedAmounts(damageMap);
  const healing = sortedAmounts(healingMap);
  const survivors: CombatUnitSnapshot[] = cloned.survivingUnits.map((unit) => cloneJson(unit));

  return {
    combatId,
    seed: seedFromEvents(cloned.events, seedFallback),
    winner: cloned.winner,
    durationTicks: cloned.durationTicks,
    events: cloned.events.map((event) => cloneJson(event)),
    damageDealt,
    totalDamageDealt: sumAmounts(damageDealt),
    healing,
    totalHealing: sumAmounts(healing),
    survivors,
    playerDamage: cloned.playerDamage,
    finalStateHash: cloned.finalStateHash,
  };
}
