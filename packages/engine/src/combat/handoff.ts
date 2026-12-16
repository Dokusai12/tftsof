import {
  combatInputSchema,
  combatResultSchema,
  type CombatBoardSnapshot,
  type CombatInput,
  type CombatResult,
  type CombatUnitSnapshot,
} from "@cinderwell/combat";
import type {
  ChampionCombatStats,
  ChampionId,
  MatchState,
  PlayerId,
  PlayerState,
  UnitInstance,
} from "@cinderwell/protocol";

import { asPlayerId } from "../ids.js";
import { fightStatsForStarLevel } from "./stats.js";

export interface PendingCombat {
  readonly combatId: string;
  readonly kind: "pvp" | "pve" | "ghost";
  readonly attackerId: PlayerId;
  readonly defenderId: PlayerId;
  readonly ghostSourceId: PlayerId | null;
  readonly input: CombatInput;
}

export interface SubmittedCombat {
  readonly combatId: string;
  readonly result: CombatResult;
}

export type CombatStatsLookup = (championId: ChampionId) => ChampionCombatStats;

export function snapshotUnit(
  unit: UnitInstance,
  lookupStats: CombatStatsLookup,
): CombatUnitSnapshot {
  if (unit.hex === null) {
    throw new Error(`Cannot snapshot unit '${unit.instanceId}' without a board hex.`);
  }
  return {
    instanceId: unit.instanceId,
    championId: unit.championId,
    starLevel: unit.starLevel,
    hex: { q: unit.hex.q, r: unit.hex.r },
    itemIds: [...unit.itemIds],
    stats: fightStatsForStarLevel(lookupStats(unit.championId), unit.starLevel),
  };
}

export function snapshotBoard(
  player: PlayerState,
  lookupStats: CombatStatsLookup,
): CombatBoardSnapshot {
  const units: CombatUnitSnapshot[] = [];
  for (const unit of player.board) {
    if (unit.hex === null) {
      continue;
    }
    units.push(snapshotUnit(unit, lookupStats));
  }
  return { playerId: player.playerId, units };
}

export function snapshotUnits(
  units: readonly UnitInstance[],
  playerId: PlayerId,
  lookupStats: CombatStatsLookup,
): CombatBoardSnapshot {
  return snapshotBoard(
    {
      playerId,
      displayName: "snapshot",
      controller: "ghost",
      health: 0,
      gold: 0,
      experience: 0,
      level: 1,
      board: units,
      bench: [],
      shop: { locked: false, freeRerolls: 0, offers: [] },
      itemBench: [],
      traits: [],
      augments: [],
      streak: { kind: "none", length: 0 },
      combatHistory: [],
      unlockProgress: { unlockedChampionIds: [], questFlags: {} },
      encounterState: { encounterId: null, completedEncounterIds: [] },
      placement: null,
      eliminated: false,
      ready: false,
    },
    lookupStats,
  );
}

export function buildCombatInput(
  match: MatchState,
  attacker: CombatBoardSnapshot,
  defender: CombatBoardSnapshot,
  seed: string,
): CombatInput {
  return combatInputSchema.parse({
    seed,
    attacker,
    defender,
    rulesetVersion: match.versions.rulesetVersion,
    contentVersion: match.versions.contentVersion,
    versions: match.versions,
    modifiers: [],
  });
}

export function parseCombatResult(raw: unknown): CombatResult {
  return combatResultSchema.parse(raw);
}

export function pveOpponentId(roundIndex: number): PlayerId {
  return asPlayerId(`pve-${roundIndex}`);
}

export type CombatResolver = (input: CombatInput) => CombatResult;
