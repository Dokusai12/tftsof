import { z } from "zod";

import { axialCoordSchema, type AxialCoord } from "./hex.js";
import {
  augmentIdSchema,
  championIdSchema,
  encounterIdSchema,
  itemIdSchema,
  playerIdSchema,
  traitIdSchema,
  unitInstanceIdSchema,
  type AugmentId,
  type ChampionId,
  type EncounterId,
  type ItemId,
  type PlayerId,
  type TraitId,
  type UnitInstanceId,
} from "./ids.js";
import { playerControllerKindSchema, type PlayerControllerKind } from "./phases.js";

export const UNIT_LOCATIONS = ["board", "bench", "shop_preview"] as const;
export type UnitLocation = (typeof UNIT_LOCATIONS)[number];

export interface UnitInstance {
  readonly instanceId: UnitInstanceId;
  readonly championId: ChampionId;
  readonly starLevel: number;
  readonly location: UnitLocation;
  readonly hex: AxialCoord | null;
  readonly benchSlot: number | null;
  readonly itemIds: readonly ItemId[];
  readonly ownerId: PlayerId;
}

export const unitInstanceSchema = z.strictObject({
  instanceId: unitInstanceIdSchema,
  championId: championIdSchema,
  starLevel: z.number().int().positive(),
  location: z.enum(UNIT_LOCATIONS),
  hex: axialCoordSchema.nullable(),
  benchSlot: z.number().int().nonnegative().nullable(),
  itemIds: z.array(itemIdSchema),
  ownerId: playerIdSchema,
});

export interface ShopOffer {
  readonly slotIndex: number;
  readonly championId: ChampionId | null;
  readonly cost: number | null;
  readonly sold: boolean;
}

export const shopOfferSchema = z.strictObject({
  slotIndex: z.number().int().nonnegative(),
  championId: championIdSchema.nullable(),
  cost: z.number().int().nonnegative().nullable(),
  sold: z.boolean(),
});

export interface ShopState {
  readonly locked: boolean;
  readonly freeRerolls: number;
  readonly offers: readonly ShopOffer[];
}

export const shopStateSchema = z.strictObject({
  locked: z.boolean(),
  freeRerolls: z.number().int().nonnegative(),
  offers: z.array(shopOfferSchema),
});

export interface TraitActivation {
  readonly traitId: TraitId;
  readonly uniqueChampionCount: number;
  readonly activeBreakpoint: number | null;
}

export const traitActivationSchema = z.strictObject({
  traitId: traitIdSchema,
  uniqueChampionCount: z.number().int().nonnegative(),
  activeBreakpoint: z.number().int().nonnegative().nullable(),
});

export interface StreakState {
  readonly kind: "win" | "loss" | "none";
  readonly length: number;
}

export const streakStateSchema = z.strictObject({
  kind: z.enum(["win", "loss", "none"]),
  length: z.number().int().nonnegative(),
});

export interface CombatHistoryEntry {
  readonly roundIndex: number;
  readonly opponentId: PlayerId | null;
  readonly outcome: "win" | "loss" | "draw" | "pve" | "ghost";
  readonly damageDealt: number;
  readonly damageTaken: number;
}

export const combatHistoryEntrySchema = z.strictObject({
  roundIndex: z.number().int().nonnegative(),
  opponentId: playerIdSchema.nullable(),
  outcome: z.enum(["win", "loss", "draw", "pve", "ghost"]),
  damageDealt: z.number().int(),
  damageTaken: z.number().int(),
});

export interface UnlockProgress {
  readonly unlockedChampionIds: readonly ChampionId[];
  readonly questFlags: Readonly<Record<string, boolean>>;
}

export const unlockProgressSchema = z.strictObject({
  unlockedChampionIds: z.array(championIdSchema),
  questFlags: z.record(z.string(), z.boolean()),
});

export interface EncounterPlayerState {
  readonly encounterId: EncounterId | null;
  readonly completedEncounterIds: readonly EncounterId[];
}

export const encounterPlayerStateSchema = z.strictObject({
  encounterId: encounterIdSchema.nullable(),
  completedEncounterIds: z.array(encounterIdSchema),
});

export interface PlayerState {
  readonly playerId: PlayerId;
  readonly displayName: string;
  readonly controller: PlayerControllerKind;
  readonly health: number;
  readonly gold: number;
  readonly experience: number;
  readonly level: number;
  readonly board: readonly UnitInstance[];
  readonly bench: readonly UnitInstance[];
  readonly shop: ShopState;
  readonly itemBench: readonly ItemId[];
  readonly traits: readonly TraitActivation[];
  readonly augments: readonly AugmentId[];
  readonly streak: StreakState;
  readonly combatHistory: readonly CombatHistoryEntry[];
  readonly unlockProgress: UnlockProgress;
  readonly encounterState: EncounterPlayerState;
  readonly placement: number | null;
  readonly eliminated: boolean;
  readonly ready: boolean;
}

export const playerStateSchema = z.strictObject({
  playerId: playerIdSchema,
  displayName: z.string().min(1).max(64),
  controller: playerControllerKindSchema,
  health: z.number().int(),
  gold: z.number().int().nonnegative(),
  experience: z.number().int().nonnegative(),
  level: z.number().int().positive(),
  board: z.array(unitInstanceSchema),
  bench: z.array(unitInstanceSchema),
  shop: shopStateSchema,
  itemBench: z.array(itemIdSchema),
  traits: z.array(traitActivationSchema),
  augments: z.array(augmentIdSchema),
  streak: streakStateSchema,
  combatHistory: z.array(combatHistoryEntrySchema),
  unlockProgress: unlockProgressSchema,
  encounterState: encounterPlayerStateSchema,
  placement: z.number().int().positive().nullable(),
  eliminated: z.boolean(),
  ready: z.boolean(),
});
