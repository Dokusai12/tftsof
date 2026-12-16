import {
  axialCoordSchema,
  championCombatStatsSchema,
  championIdSchema,
  itemIdSchema,
  matchVersionsSchema,
  playerIdSchema,
  unitInstanceIdSchema,
  versionStringSchema,
  type AxialCoord,
  type ChampionCombatStats,
  type ChampionId,
  type ItemId,
  type MatchVersions,
  type PlayerId,
  type UnitInstanceId,
  type VersionString,
} from "@cinderwell/protocol";
import { z } from "zod";

export interface CombatUnitSnapshot {
  readonly instanceId: UnitInstanceId;
  readonly championId: ChampionId;
  readonly starLevel: number;
  readonly hex: AxialCoord;
  readonly itemIds: readonly ItemId[];
  readonly stats: ChampionCombatStats;
}

export const combatUnitSnapshotSchema = z.strictObject({
  instanceId: unitInstanceIdSchema,
  championId: championIdSchema,
  starLevel: z.number().int().positive(),
  hex: axialCoordSchema,
  itemIds: z.array(itemIdSchema),
  stats: championCombatStatsSchema,
});

export interface CombatBoardSnapshot {
  readonly playerId: PlayerId;
  readonly units: readonly CombatUnitSnapshot[];
}

export const combatBoardSnapshotSchema = z.strictObject({
  playerId: playerIdSchema,
  units: z.array(combatUnitSnapshotSchema),
});

export interface CombatModifier {
  readonly id: string;
  readonly source: "augment" | "trait" | "item" | "encounter" | "ruleset";
}

export const combatModifierSchema = z.strictObject({
  id: z.string().min(1),
  source: z.enum(["augment", "trait", "item", "encounter", "ruleset"]),
});

export interface CombatInput {
  readonly seed: string;
  readonly attacker: CombatBoardSnapshot;
  readonly defender: CombatBoardSnapshot;
  readonly rulesetVersion: VersionString;
  readonly contentVersion: VersionString;
  readonly versions: MatchVersions;
  readonly modifiers: readonly CombatModifier[];
}

export const combatInputSchema = z.strictObject({
  seed: z.string().min(1),
  attacker: combatBoardSnapshotSchema,
  defender: combatBoardSnapshotSchema,
  rulesetVersion: versionStringSchema,
  contentVersion: versionStringSchema,
  versions: matchVersionsSchema,
  modifiers: z.array(combatModifierSchema),
});

export interface CombatStatistics {
  readonly ticks: number;
  readonly damageByUnit: Readonly<Record<string, number>>;
}

export const combatStatisticsSchema = z.strictObject({
  ticks: z.number().int().nonnegative(),
  damageByUnit: z.record(z.string(), z.number()),
});

export interface CombatResult {
  readonly winner: "attacker" | "defender" | "draw";
  readonly durationTicks: number;
  readonly survivingUnits: readonly CombatUnitSnapshot[];
  readonly events: readonly unknown[];
  readonly statistics: CombatStatistics;
  readonly playerDamage: number;
  readonly finalStateHash: string;
}

export const combatResultSchema = z.strictObject({
  winner: z.enum(["attacker", "defender", "draw"]),
  durationTicks: z.number().int().nonnegative(),
  survivingUnits: z.array(combatUnitSnapshotSchema),
  events: z.array(z.unknown()),
  statistics: combatStatisticsSchema,
  playerDamage: z.number().int().nonnegative(),
  finalStateHash: z.string().min(1),
});

export class CombatNotImplementedError extends Error {
  constructor() {
    super("Combat simulation is not implemented in Wave 0.");
    this.name = "CombatNotImplementedError";
  }
}
