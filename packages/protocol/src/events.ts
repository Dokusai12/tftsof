import { z } from "zod";

import {
  eventIdSchema,
  matchIdSchema,
  playerIdSchema,
  unitInstanceIdSchema,
} from "./ids.js";
import { matchPhaseSchema } from "./phases.js";

export const EVENT_PRIORITIES = ["system", "high", "normal", "low"] as const;
export type EventPriority = (typeof EVENT_PRIORITIES)[number];
export const eventPrioritySchema = z.enum(EVENT_PRIORITIES);

export const eventOwnerSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("match") }),
  z.strictObject({ kind: z.literal("player"), playerId: playerIdSchema }),
  z.strictObject({
    kind: z.literal("unit"),
    playerId: playerIdSchema,
    unitInstanceId: unitInstanceIdSchema,
  }),
]);

export type EventOwner = z.infer<typeof eventOwnerSchema>;

const eventBase = {
  eventId: eventIdSchema,
  matchId: matchIdSchema,
  sequence: z.number().int().nonnegative(),
  tick: z.number().int().nonnegative().nullable(),
  phase: matchPhaseSchema,
  priority: eventPrioritySchema,
  owner: eventOwnerSchema,
  sourceEventId: eventIdSchema.nullable(),
};

export const gameEventSchema = z.discriminatedUnion("type", [
  z.strictObject({
    ...eventBase,
    type: z.literal("match_created"),
    payload: z.strictObject({ seed: z.string().min(1) }),
  }),
  z.strictObject({
    ...eventBase,
    type: z.literal("phase_changed"),
    payload: z.strictObject({
      from: matchPhaseSchema,
      to: matchPhaseSchema,
    }),
  }),
  z.strictObject({
    ...eventBase,
    type: z.literal("command_applied"),
    payload: z.strictObject({
      playerId: playerIdSchema,
      commandType: z.string().min(1),
    }),
  }),
  z.strictObject({
    ...eventBase,
    type: z.literal("command_rejected"),
    payload: z.strictObject({
      playerId: playerIdSchema,
      commandType: z.string().min(1),
      reason: z.string().min(1),
    }),
  }),
  z.strictObject({
    ...eventBase,
    type: z.literal("combat_started"),
    payload: z.strictObject({
      attackerId: playerIdSchema,
      defenderId: playerIdSchema,
      seed: z.string().min(1),
    }),
  }),
  z.strictObject({
    ...eventBase,
    type: z.literal("combat_ended"),
    payload: z.strictObject({
      winnerId: playerIdSchema.nullable(),
      durationTicks: z.number().int().nonnegative(),
      stateHash: z.string().min(1),
    }),
  }),
  z.strictObject({
    ...eventBase,
    type: z.literal("player_eliminated"),
    payload: z.strictObject({
      playerId: playerIdSchema,
      placement: z.number().int().positive(),
    }),
  }),
  z.strictObject({
    ...eventBase,
    type: z.literal("match_completed"),
    payload: z.strictObject({
      placements: z.array(
        z.strictObject({
          playerId: playerIdSchema,
          placement: z.number().int().positive(),
        }),
      ),
    }),
  }),
]);

export type GameEvent = z.infer<typeof gameEventSchema>;

export const EVENT_TYPES = [
  "match_created",
  "phase_changed",
  "command_applied",
  "command_rejected",
  "combat_started",
  "combat_ended",
  "player_eliminated",
  "match_completed",
] as const;

export type GameEventType = (typeof EVENT_TYPES)[number];
