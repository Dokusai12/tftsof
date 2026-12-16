import {
  combatInputSchema,
  combatResultSchema,
  type CombatBoardSnapshot,
  type CombatInput,
  type CombatResult,
  type CombatUnitSnapshot,
} from "@cinderwell/combat";
import type { MatchState, PlayerId, PlayerState, UnitInstance } from "@cinderwell/protocol";

import { asPlayerId } from "../ids.js";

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

export function snapshotBoard(player: PlayerState): CombatBoardSnapshot {
  const units: CombatUnitSnapshot[] = [];
  for (const unit of player.board) {
    if (unit.hex === null) {
      continue;
    }
    units.push({
      instanceId: unit.instanceId,
      championId: unit.championId,
      starLevel: unit.starLevel,
      hex: { q: unit.hex.q, r: unit.hex.r },
      itemIds: [...unit.itemIds],
    });
  }
  return { playerId: player.playerId, units };
}

export function snapshotUnits(units: readonly UnitInstance[], playerId: PlayerId): CombatBoardSnapshot {
  return snapshotBoard({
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
  });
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
