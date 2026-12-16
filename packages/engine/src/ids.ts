import {
  championIdSchema,
  commandIdSchema,
  contentPackIdSchema,
  encounterIdSchema,
  eventIdSchema,
  matchIdSchema,
  playerIdSchema,
  unitInstanceIdSchema,
  type ChampionId,
  type CommandId,
  type ContentPackId,
  type EncounterId,
  type EventId,
  type MatchId,
  type PlayerId,
  type UnitInstanceId,
} from "@cinderwell/protocol";

export function asMatchId(value: string): MatchId {
  return matchIdSchema.parse(value);
}

export function asPlayerId(value: string): PlayerId {
  return playerIdSchema.parse(value);
}

export function asUnitInstanceId(value: string): UnitInstanceId {
  return unitInstanceIdSchema.parse(value);
}

export function asChampionId(value: string): ChampionId {
  return championIdSchema.parse(value);
}

export function asCommandId(value: string): CommandId {
  const parsed = commandIdSchema.safeParse(value);
  if (parsed.success) {
    return parsed.data;
  }
  return commandIdSchema.parse("invalid-command");
}

export function asEventId(value: string): EventId {
  return eventIdSchema.parse(value);
}

export function asContentPackId(value: string): ContentPackId {
  return contentPackIdSchema.parse(value);
}

export function asEncounterId(value: string): EncounterId {
  return encounterIdSchema.parse(value);
}

export function sanitizeIdFragment(value: string): string {
  const cleaned = value.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
  return cleaned.length > 0 ? cleaned.slice(0, 96) : "match";
}
