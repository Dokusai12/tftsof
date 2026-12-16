import { z } from "zod";

import {
  augmentIdSchema,
  championIdSchema,
  contentPackIdSchema,
  itemIdSchema,
  matchIdSchema,
  playerIdSchema,
  unitInstanceIdSchema,
  type AugmentId,
  type ChampionId,
  type ItemId,
  type MatchId,
  type PlayerId,
  type UnitInstanceId,
} from "./ids.js";
import {
  matchClockSchema,
  matchVersionsSchema,
  sharedPoolStateSchema,
  type MatchClock,
  type MatchState,
  type MatchVersions,
  type SharedPoolState,
} from "./match-state.js";
import {
  combatHistoryEntrySchema,
  playerStateSchema,
  streakStateSchema,
  traitActivationSchema,
  unitInstanceSchema,
  type CombatHistoryEntry,
  type PlayerState,
  type StreakState,
  type TraitActivation,
  type UnitInstance,
} from "./player-state.js";
import {
  matchPhaseSchema,
  playerControllerKindSchema,
  type MatchPhase,
  type PlayerControllerKind,
} from "./phases.js";

/**
 * Opponent board units stay public so combat and inspection can render.
 * Shop, bench, and unplaced items are omitted from this shape.
 */
export interface PublicUnitInstance {
  readonly instanceId: UnitInstanceId;
  readonly championId: ChampionId;
  readonly starLevel: number;
  readonly location: "board";
  readonly hex: UnitInstance["hex"];
  readonly itemIds: readonly ItemId[];
  readonly ownerId: PlayerId;
}

export const publicUnitInstanceSchema = z.strictObject({
  instanceId: unitInstanceIdSchema,
  championId: championIdSchema,
  starLevel: z.number().int().positive(),
  location: z.literal("board"),
  hex: unitInstanceSchema.shape.hex,
  itemIds: z.array(itemIdSchema),
  ownerId: playerIdSchema,
});

export interface PublicPlayerState {
  readonly playerId: PlayerId;
  readonly displayName: string;
  readonly controller: PlayerControllerKind;
  readonly health: number;
  readonly gold: number;
  readonly experience: number;
  readonly level: number;
  readonly board: readonly PublicUnitInstance[];
  readonly traits: readonly TraitActivation[];
  readonly augments: readonly AugmentId[];
  readonly streak: StreakState;
  readonly combatHistory: readonly CombatHistoryEntry[];
  readonly placement: number | null;
  readonly eliminated: boolean;
  readonly ready: boolean;
}

export const publicPlayerStateSchema = z.strictObject({
  playerId: playerIdSchema,
  displayName: z.string().min(1).max(64),
  controller: playerControllerKindSchema,
  health: z.number().int(),
  gold: z.number().int().nonnegative(),
  experience: z.number().int().nonnegative(),
  level: z.number().int().positive(),
  board: z.array(publicUnitInstanceSchema),
  traits: z.array(traitActivationSchema),
  augments: z.array(augmentIdSchema),
  streak: streakStateSchema,
  combatHistory: z.array(combatHistoryEntrySchema),
  placement: z.number().int().positive().nullable(),
  eliminated: z.boolean(),
  ready: z.boolean(),
});

export type PrivatePlayerState = PlayerState;
export const privatePlayerStateSchema = playerStateSchema;

export interface PlayerMatchView {
  readonly matchId: MatchId;
  readonly phase: MatchPhase;
  readonly versions: MatchVersions;
  readonly contentPackId: MatchState["contentPackId"];
  readonly clock: MatchClock;
  readonly viewerPlayerId: PlayerId;
  readonly self: PrivatePlayerState;
  readonly opponents: readonly PublicPlayerState[];
  readonly sharedPool: SharedPoolState;
  readonly activePlayerIds: readonly PlayerId[];
  readonly eliminatedPlayerIds: readonly PlayerId[];
  readonly winnerId: PlayerId | null;
}

export const playerMatchViewSchema = z.strictObject({
  matchId: matchIdSchema,
  phase: matchPhaseSchema,
  versions: matchVersionsSchema,
  contentPackId: contentPackIdSchema,
  clock: matchClockSchema,
  viewerPlayerId: playerIdSchema,
  self: privatePlayerStateSchema,
  opponents: z.array(publicPlayerStateSchema),
  sharedPool: sharedPoolStateSchema,
  activePlayerIds: z.array(playerIdSchema),
  eliminatedPlayerIds: z.array(playerIdSchema),
  winnerId: playerIdSchema.nullable(),
});

export function toPublicUnit(unit: UnitInstance): PublicUnitInstance | null {
  if (unit.location !== "board") {
    return null;
  }
  return {
    instanceId: unit.instanceId,
    championId: unit.championId,
    starLevel: unit.starLevel,
    location: "board",
    hex: unit.hex,
    itemIds: unit.itemIds,
    ownerId: unit.ownerId,
  };
}

export function toPublicPlayerState(player: PlayerState): PublicPlayerState {
  return {
    playerId: player.playerId,
    displayName: player.displayName,
    controller: player.controller,
    health: player.health,
    gold: player.gold,
    experience: player.experience,
    level: player.level,
    board: player.board.flatMap((unit) => {
      const visible = toPublicUnit(unit);
      return visible === null ? [] : [visible];
    }),
    traits: player.traits,
    augments: player.augments,
    streak: player.streak,
    combatHistory: player.combatHistory,
    placement: player.placement,
    eliminated: player.eliminated,
    ready: player.ready,
  };
}

export function createPlayerMatchView(match: MatchState, viewerPlayerId: PlayerId): PlayerMatchView {
  const self = match.players.find((player) => player.playerId === viewerPlayerId);
  if (self === undefined) {
    throw new Error(`Viewer '${viewerPlayerId}' is not in this match.`);
  }

  return playerMatchViewSchema.parse({
    matchId: match.matchId,
    phase: match.phase,
    versions: match.versions,
    contentPackId: match.contentPackId,
    clock: match.clock,
    viewerPlayerId,
    self,
    opponents: match.players
      .filter((player) => player.playerId !== viewerPlayerId)
      .map((player) => toPublicPlayerState(player)),
    sharedPool: match.sharedPool,
    activePlayerIds: match.activePlayerIds,
    eliminatedPlayerIds: match.eliminatedPlayerIds,
    winnerId: match.winnerId,
  });
}

export const HIDDEN_OPPONENT_FIELDS = [
  "shop",
  "bench",
  "itemBench",
  "unlockProgress",
  "encounterState",
] as const;
