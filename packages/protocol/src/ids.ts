import { z } from "zod";

export const entityIdSchema = z.string().min(1).max(128);
export type EntityId = z.infer<typeof entityIdSchema>;

export const matchIdSchema = entityIdSchema.brand<"MatchId">();
export type MatchId = z.infer<typeof matchIdSchema>;

export const playerIdSchema = entityIdSchema.brand<"PlayerId">();
export type PlayerId = z.infer<typeof playerIdSchema>;

export const unitInstanceIdSchema = entityIdSchema.brand<"UnitInstanceId">();
export type UnitInstanceId = z.infer<typeof unitInstanceIdSchema>;

export const championIdSchema = entityIdSchema.brand<"ChampionId">();
export type ChampionId = z.infer<typeof championIdSchema>;

export const traitIdSchema = entityIdSchema.brand<"TraitId">();
export type TraitId = z.infer<typeof traitIdSchema>;

export const itemIdSchema = entityIdSchema.brand<"ItemId">();
export type ItemId = z.infer<typeof itemIdSchema>;

export const augmentIdSchema = entityIdSchema.brand<"AugmentId">();
export type AugmentId = z.infer<typeof augmentIdSchema>;

export const encounterIdSchema = entityIdSchema.brand<"EncounterId">();
export type EncounterId = z.infer<typeof encounterIdSchema>;

export const commandIdSchema = entityIdSchema.brand<"CommandId">();
export type CommandId = z.infer<typeof commandIdSchema>;

export const eventIdSchema = entityIdSchema.brand<"EventId">();
export type EventId = z.infer<typeof eventIdSchema>;

export const contentPackIdSchema = entityIdSchema.brand<"ContentPackId">();
export type ContentPackId = z.infer<typeof contentPackIdSchema>;

export const versionStringSchema = z.string().min(1).max(64);
export type VersionString = z.infer<typeof versionStringSchema>;
