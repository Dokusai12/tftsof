import { z } from "zod";

import {
  championIdSchema,
  contentPackIdSchema,
  matchIdSchema,
  playerIdSchema,
  versionStringSchema,
  type ChampionId,
  type ContentPackId,
  type MatchId,
  type PlayerId,
  type VersionString,
} from "./ids.js";
import { matchPhaseSchema, type MatchPhase } from "./phases.js";
import { playerStateSchema, type PlayerState } from "./player-state.js";

export interface SharedPoolEntry {
  readonly championId: ChampionId;
  readonly remaining: number;
}

export const sharedPoolEntrySchema = z.strictObject({
  championId: championIdSchema,
  remaining: z.number().int().nonnegative(),
});

export interface SharedPoolState {
  readonly entries: readonly SharedPoolEntry[];
}

export const sharedPoolStateSchema = z.strictObject({
  entries: z.array(sharedPoolEntrySchema),
});

export interface MatchVersions {
  readonly rulesetVersion: VersionString;
  readonly contentVersion: VersionString;
  readonly protocolVersion: VersionString;
  readonly engineVersion: VersionString;
}

export const matchVersionsSchema = z.strictObject({
  rulesetVersion: versionStringSchema,
  contentVersion: versionStringSchema,
  protocolVersion: versionStringSchema,
  engineVersion: versionStringSchema,
});

export interface MatchClock {
  readonly roundIndex: number;
  readonly stageLabel: string;
  readonly phaseStartedAtMs: number | null;
  readonly phaseDurationMs: number | null;
}

export const matchClockSchema = z.strictObject({
  roundIndex: z.number().int().nonnegative(),
  stageLabel: z.string().min(1),
  phaseStartedAtMs: z.number().int().nonnegative().nullable(),
  phaseDurationMs: z.number().int().nonnegative().nullable(),
});

export interface MatchState {
  readonly matchId: MatchId;
  readonly seed: string;
  readonly phase: MatchPhase;
  readonly versions: MatchVersions;
  readonly contentPackId: ContentPackId;
  readonly clock: MatchClock;
  readonly players: readonly PlayerState[];
  readonly sharedPool: SharedPoolState;
  readonly activePlayerIds: readonly PlayerId[];
  readonly eliminatedPlayerIds: readonly PlayerId[];
  readonly winnerId: PlayerId | null;
}

export const matchStateSchema = z.strictObject({
  matchId: matchIdSchema,
  seed: z.string().min(1),
  phase: matchPhaseSchema,
  versions: matchVersionsSchema,
  contentPackId: contentPackIdSchema,
  clock: matchClockSchema,
  players: z.array(playerStateSchema),
  sharedPool: sharedPoolStateSchema,
  activePlayerIds: z.array(playerIdSchema),
  eliminatedPlayerIds: z.array(playerIdSchema),
  winnerId: playerIdSchema.nullable(),
});
