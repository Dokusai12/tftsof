import type { PveEncounterDefinition, PveEnemyType } from "./types.js";

/**
 * Original Cinderwell PvE enemy types. Combat stats are labelled assumptions
 * so the engine can snapshot fights without editing the combat package.
 */
export const CINDERWELL_PVE_ENEMY_TYPES: readonly PveEnemyType[] = [
  {
    id: "cinderwell-pve-ashmote",
    name: "Ashmote",
    role: "Stage-opening cinder swarmling.",
    numbersStatus: "assumption",
    stats: {
      maxHealth: 280,
      attackDamage: 22,
      armor: 8,
      attackRange: 1,
      attackIntervalTicks: 22,
      moveIntervalTicks: 10,
    },
  },
  {
    id: "cinderwell-pve-kilnbit",
    name: "Kilnbit",
    role: "Sturdier stage-1 kiln scrap.",
    numbersStatus: "assumption",
    stats: {
      maxHealth: 420,
      attackDamage: 28,
      armor: 14,
      attackRange: 1,
      attackIntervalTicks: 20,
      moveIntervalTicks: 9,
    },
  },
  {
    id: "cinderwell-pve-claycoil",
    name: "Claycoil",
    role: "Stage-2 coil brute.",
    numbersStatus: "assumption",
    stats: {
      maxHealth: 700,
      attackDamage: 40,
      armor: 22,
      attackRange: 1,
      attackIntervalTicks: 20,
      moveIntervalTicks: 9,
    },
  },
  {
    id: "cinderwell-pve-cinderfang",
    name: "Cinderfang",
    role: "Stage-3 pack hunter.",
    numbersStatus: "assumption",
    stats: {
      maxHealth: 640,
      attackDamage: 48,
      armor: 16,
      attackRange: 1,
      attackIntervalTicks: 16,
      moveIntervalTicks: 7,
    },
  },
  {
    id: "cinderwell-pve-glasswing",
    name: "Glasswing",
    role: "Stage-4 glass skirmisher.",
    numbersStatus: "assumption",
    stats: {
      maxHealth: 720,
      attackDamage: 55,
      armor: 18,
      attackRange: 3,
      attackIntervalTicks: 18,
      moveIntervalTicks: 8,
    },
  },
  {
    id: "cinderwell-pve-hearthcolossus",
    name: "Hearthcolossus",
    role: "Stage-finale hearth boss.",
    numbersStatus: "assumption",
    stats: {
      maxHealth: 1800,
      attackDamage: 80,
      armor: 40,
      attackRange: 1,
      attackIntervalTicks: 22,
      moveIntervalTicks: 10,
    },
  },
];

function encounter(
  definition: Omit<PveEncounterDefinition, "numbersStatus">,
): PveEncounterDefinition {
  return { ...definition, numbersStatus: "assumption" };
}

/**
 * Original PvE boards keyed to the engine stage schedule.
 * Spawn counts and hexes are labelled assumptions.
 */
export const CINDERWELL_PVE_ENCOUNTERS: readonly PveEncounterDefinition[] = [
  encounter({
    id: "cinderwell-pve-1-2",
    name: "Ashmote Drift",
    stageLabel: "1-2",
    minStage: 1,
    maxStage: 1,
    roundInStage: 2,
    spawns: [
      { enemyTypeId: "cinderwell-pve-ashmote", hex: { q: 2, r: 3 }, starLevel: 1 },
      { enemyTypeId: "cinderwell-pve-ashmote", hex: { q: 3, r: 3 }, starLevel: 1 },
      { enemyTypeId: "cinderwell-pve-ashmote", hex: { q: 4, r: 3 }, starLevel: 1 },
    ],
  }),
  encounter({
    id: "cinderwell-pve-1-3",
    name: "Ashmote Line",
    stageLabel: "1-3",
    minStage: 1,
    maxStage: 1,
    roundInStage: 3,
    spawns: [
      { enemyTypeId: "cinderwell-pve-ashmote", hex: { q: 1, r: 3 }, starLevel: 1 },
      { enemyTypeId: "cinderwell-pve-ashmote", hex: { q: 2, r: 3 }, starLevel: 1 },
      { enemyTypeId: "cinderwell-pve-ashmote", hex: { q: 4, r: 3 }, starLevel: 1 },
      { enemyTypeId: "cinderwell-pve-ashmote", hex: { q: 5, r: 3 }, starLevel: 1 },
    ],
  }),
  encounter({
    id: "cinderwell-pve-1-4",
    name: "Kilnbit Watch",
    stageLabel: "1-4",
    minStage: 1,
    maxStage: 1,
    roundInStage: 4,
    spawns: [
      { enemyTypeId: "cinderwell-pve-ashmote", hex: { q: 2, r: 3 }, starLevel: 1 },
      { enemyTypeId: "cinderwell-pve-kilnbit", hex: { q: 3, r: 2 }, starLevel: 1 },
      { enemyTypeId: "cinderwell-pve-ashmote", hex: { q: 4, r: 3 }, starLevel: 1 },
    ],
  }),
  encounter({
    id: "cinderwell-pve-claycoil",
    name: "Claycoil Nest",
    stageLabel: null,
    minStage: 2,
    maxStage: 2,
    roundInStage: 7,
    spawns: [
      { enemyTypeId: "cinderwell-pve-claycoil", hex: { q: 2, r: 2 }, starLevel: 1 },
      { enemyTypeId: "cinderwell-pve-claycoil", hex: { q: 4, r: 2 }, starLevel: 1 },
      { enemyTypeId: "cinderwell-pve-ashmote", hex: { q: 3, r: 3 }, starLevel: 1 },
    ],
  }),
  encounter({
    id: "cinderwell-pve-cinderfang",
    name: "Cinderfang Pack",
    stageLabel: null,
    minStage: 3,
    maxStage: 3,
    roundInStage: 7,
    spawns: [
      { enemyTypeId: "cinderwell-pve-cinderfang", hex: { q: 1, r: 3 }, starLevel: 1 },
      { enemyTypeId: "cinderwell-pve-cinderfang", hex: { q: 3, r: 2 }, starLevel: 1 },
      { enemyTypeId: "cinderwell-pve-cinderfang", hex: { q: 5, r: 3 }, starLevel: 1 },
    ],
  }),
  encounter({
    id: "cinderwell-pve-glasswing",
    name: "Glasswing Roost",
    stageLabel: null,
    minStage: 4,
    maxStage: 4,
    roundInStage: 7,
    spawns: [
      { enemyTypeId: "cinderwell-pve-glasswing", hex: { q: 1, r: 3 }, starLevel: 1 },
      { enemyTypeId: "cinderwell-pve-glasswing", hex: { q: 3, r: 3 }, starLevel: 1 },
      { enemyTypeId: "cinderwell-pve-glasswing", hex: { q: 5, r: 3 }, starLevel: 1 },
      { enemyTypeId: "cinderwell-pve-kilnbit", hex: { q: 3, r: 2 }, starLevel: 1 },
    ],
  }),
  encounter({
    id: "cinderwell-pve-hearthcolossus",
    name: "Hearthcolossus Stand",
    stageLabel: null,
    minStage: 5,
    maxStage: null,
    roundInStage: 7,
    spawns: [
      { enemyTypeId: "cinderwell-pve-hearthcolossus", hex: { q: 3, r: 2 }, starLevel: 1 },
      { enemyTypeId: "cinderwell-pve-cinderfang", hex: { q: 2, r: 3 }, starLevel: 1 },
      { enemyTypeId: "cinderwell-pve-cinderfang", hex: { q: 4, r: 3 }, starLevel: 1 },
    ],
  }),
];
