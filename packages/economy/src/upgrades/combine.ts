import type { ChampionId, PlayerState, UnitInstance, UnitInstanceId } from "@cinderwell/protocol";

import { copiesForStarLevel } from "../gold/gold.js";
import {
  CINDERWELL_ECONOMY_TABLES,
  type EconomyTables,
} from "../tables/economy-tables.js";

export interface CombineResult {
  readonly player: PlayerState;
  readonly combined: boolean;
}

function unitCopyCount(units: readonly UnitInstance[]): number {
  return units.reduce((sum, unit) => sum + copiesForStarLevel(unit.starLevel), 0);
}

function locationRank(unit: UnitInstance): number {
  if (unit.location === "board") {
    return 0;
  }
  if (unit.location === "bench") {
    return 1;
  }
  return 2;
}

function compareUnits(left: UnitInstance, right: UnitInstance): number {
  const locationDelta = locationRank(left) - locationRank(right);
  if (locationDelta !== 0) {
    return locationDelta;
  }
  if (left.location === "bench" && right.location === "bench") {
    return (left.benchSlot ?? 0) - (right.benchSlot ?? 0);
  }
  return left.instanceId.localeCompare(right.instanceId);
}

function mergeItems(units: readonly UnitInstance[]): UnitInstance["itemIds"] {
  const items: UnitInstance["itemIds"][number][] = [];
  for (const unit of units) {
    for (const itemId of unit.itemIds) {
      items.push(itemId);
    }
  }
  return items;
}

export function combineStarUpgrades(
  player: PlayerState,
  tables: EconomyTables = CINDERWELL_ECONOMY_TABLES,
): CombineResult {
  const combineCount = tables.copiesToCombine.value;
  const maxStar = tables.maxStandardStarLevel.value;
  let board = [...player.board];
  let bench = [...player.bench];
  let combined = false;
  const copiesBefore = unitCopyCount([...board, ...bench]);

  let progressed = true;
  while (progressed) {
    progressed = false;
    const groups = new Map<string, UnitInstance[]>();
    for (const unit of [...board, ...bench]) {
      if (unit.starLevel >= maxStar) {
        continue;
      }
      const key = `${unit.championId}::${String(unit.starLevel)}`;
      const group = groups.get(key) ?? [];
      group.push(unit);
      groups.set(key, group);
    }

    for (const group of groups.values()) {
      if (group.length < combineCount) {
        continue;
      }
      const selected = [...group].sort(compareUnits).slice(0, combineCount);
      const keeper = selected[0];
      if (keeper === undefined) {
        continue;
      }
      const consumedIds = new Set(selected.map((unit) => unit.instanceId));
      const upgraded: UnitInstance = {
        ...keeper,
        starLevel: keeper.starLevel + 1,
        itemIds: mergeItems(selected),
      };
      board = board
        .filter((unit) => !consumedIds.has(unit.instanceId))
        .concat(upgraded.location === "board" ? [upgraded] : []);
      bench = bench
        .filter((unit) => !consumedIds.has(unit.instanceId))
        .concat(upgraded.location === "bench" ? [upgraded] : []);
      combined = true;
      progressed = true;
      break;
    }
  }

  const copiesAfter = unitCopyCount([...board, ...bench]);
  if (copiesAfter !== copiesBefore) {
    throw new Error("Star upgrade copy accounting lost or duplicated copies.");
  }

  return {
    player: {
      ...player,
      board,
      bench,
    },
    combined,
  };
}

export function countChampionCopies(player: PlayerState, championId: ChampionId): number {
  return unitCopyCount(
    [...player.board, ...player.bench].filter((unit) => unit.championId === championId),
  );
}

export function findOwnedUnit(
  player: PlayerState,
  unitInstanceId: UnitInstanceId,
): UnitInstance | undefined {
  return [...player.board, ...player.bench].find((unit) => unit.instanceId === unitInstanceId);
}
