import {
  CINDERWELL_PVE_ENCOUNTERS,
  CINDERWELL_PVE_ENEMY_TYPES,
  type PveEncounterDefinition,
} from "@cinderwell/content";
import type { CombatUnitSnapshot } from "@cinderwell/combat";
import { championIdSchema, unitInstanceIdSchema } from "@cinderwell/protocol";

export function describePveEncounter(stageLabel: string, stage: number, roundInStage: number): PveEncounterDefinition {
  const exact = CINDERWELL_PVE_ENCOUNTERS.find((encounter) => encounter.stageLabel === stageLabel);
  if (exact !== undefined) {
    return exact;
  }
  const finale = CINDERWELL_PVE_ENCOUNTERS.find((encounter) => {
    if (encounter.roundInStage !== null && encounter.roundInStage !== roundInStage) {
      return false;
    }
    if (stage < encounter.minStage) {
      return false;
    }
    if (encounter.maxStage !== null && stage > encounter.maxStage) {
      return false;
    }
    return encounter.stageLabel === null;
  });
  if (finale !== undefined) {
    return finale;
  }
  const fallback = CINDERWELL_PVE_ENCOUNTERS[0];
  if (fallback === undefined) {
    throw new Error("Cinderwell PvE catalogue is empty.");
  }
  return fallback;
}

export function snapshotPveEncounter(
  encounter: PveEncounterDefinition,
  roundIndex: number,
  attackerId: string,
): CombatUnitSnapshot[] {
  return encounter.spawns.map((spawn, index) => {
    const enemy = CINDERWELL_PVE_ENEMY_TYPES.find((entry) => entry.id === spawn.enemyTypeId);
    if (enemy === undefined) {
      throw new Error(`Unknown PvE enemy '${spawn.enemyTypeId}'.`);
    }
    return {
      instanceId: unitInstanceIdSchema.parse(`pve-${roundIndex}-${attackerId}-${index}`),
      championId: championIdSchema.parse(enemy.id),
      starLevel: spawn.starLevel,
      hex: { q: spawn.hex.q, r: spawn.hex.r },
      itemIds: [],
      stats: enemy.stats,
    };
  });
}
