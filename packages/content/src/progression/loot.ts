import type { LootTableRow } from "./types.js";

/**
 * Original PvE loot table. Gold and champion-drop values are labelled
 * assumptions. Community PvE component odds were not copied. Item-catalogue
 * drops are omitted because the item catalogue is outside this pass.
 */
export const CINDERWELL_LOOT_TABLE: readonly LootTableRow[] = [
  {
    minStage: 1,
    maxStage: 1,
    winGold: 1,
    lossGold: 0,
    winChampionCost: null,
    numbersStatus: "assumption",
  },
  {
    minStage: 2,
    maxStage: 2,
    winGold: 2,
    lossGold: 1,
    winChampionCost: 1,
    numbersStatus: "assumption",
  },
  {
    minStage: 3,
    maxStage: 4,
    winGold: 3,
    lossGold: 1,
    winChampionCost: 2,
    numbersStatus: "assumption",
  },
  {
    minStage: 5,
    maxStage: null,
    winGold: 4,
    lossGold: 2,
    winChampionCost: 3,
    numbersStatus: "assumption",
  },
];
