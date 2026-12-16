import type { CombatInput, CombatUnitSnapshot } from "../src/index.js";
import {
  championIdSchema,
  playerIdSchema,
  unitInstanceIdSchema,
  versionStringSchema,
} from "@cinderwell/protocol";

export const TEST_COMBAT_STATS = {
  maxHealth: 500,
  attackDamage: 50,
  armor: 20,
  attackRange: 1,
  attackIntervalTicks: 20,
  moveIntervalTicks: 8,
} as const;

export function unit(
  instanceId: string,
  hex: { q: number; r: number },
  starLevel = 1,
  stats: CombatUnitSnapshot["stats"] = TEST_COMBAT_STATS,
): CombatUnitSnapshot {
  return {
    instanceId: unitInstanceIdSchema.parse(instanceId),
    championId: championIdSchema.parse("cinder-test-unit"),
    starLevel,
    hex,
    itemIds: [],
    stats: { ...stats },
  };
}

export function combatInput(options: {
  seed?: string;
  attacker: readonly CombatUnitSnapshot[];
  defender: readonly CombatUnitSnapshot[];
}): CombatInput {
  const version = versionStringSchema.parse("0.0.0-unfrozen");
  return {
    seed: options.seed ?? "combat-test-seed",
    attacker: {
      playerId: playerIdSchema.parse("player-attacker"),
      units: options.attacker,
    },
    defender: {
      playerId: playerIdSchema.parse("player-defender"),
      units: options.defender,
    },
    rulesetVersion: version,
    contentVersion: version,
    versions: {
      rulesetVersion: version,
      contentVersion: version,
      protocolVersion: versionStringSchema.parse("0.0.0-wave0"),
      engineVersion: versionStringSchema.parse("0.0.0-wave0"),
    },
    modifiers: [],
  };
}

export function eventTypes(events: readonly unknown[]): string[] {
  return events.map((event) => {
    if (event !== null && typeof event === "object" && "type" in event) {
      return String((event as { type: unknown }).type);
    }
    return "unknown";
  });
}
