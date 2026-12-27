import { z } from "zod";

import { axialCoordSchema } from "./hex.js";
import {
  augmentIdSchema,
  championIdSchema,
  commandIdSchema,
  itemIdSchema,
  matchIdSchema,
  playerIdSchema,
  unitInstanceIdSchema,
} from "./ids.js";

const commandBase = {
  commandId: commandIdSchema,
  matchId: matchIdSchema,
  playerId: playerIdSchema,
  sequence: z.number().int().nonnegative(),
};

export const playerCommandSchema = z.discriminatedUnion("type", [
  z.strictObject({
    ...commandBase,
    type: z.literal("ready"),
  }),
  z.strictObject({
    ...commandBase,
    type: z.literal("buy_unit"),
    shopSlotIndex: z.number().int().nonnegative(),
  }),
  z.strictObject({
    ...commandBase,
    type: z.literal("sell_unit"),
    unitInstanceId: unitInstanceIdSchema,
  }),
  z.strictObject({
    ...commandBase,
    type: z.literal("move_unit"),
    unitInstanceId: unitInstanceIdSchema,
    destination: z.discriminatedUnion("kind", [
      z.strictObject({ kind: z.literal("board"), hex: axialCoordSchema }),
      z.strictObject({
        kind: z.literal("bench"),
        benchSlot: z.number().int().nonnegative(),
      }),
    ]),
  }),
  z.strictObject({
    ...commandBase,
    type: z.literal("swap_units"),
    firstUnitInstanceId: unitInstanceIdSchema,
    secondUnitInstanceId: unitInstanceIdSchema,
  }),
  z.strictObject({
    ...commandBase,
    type: z.literal("refresh_shop"),
  }),
  z.strictObject({
    ...commandBase,
    type: z.literal("set_shop_lock"),
    locked: z.boolean(),
  }),
  z.strictObject({
    ...commandBase,
    type: z.literal("buy_experience"),
  }),
  z.strictObject({
    ...commandBase,
    type: z.literal("equip_item"),
    itemId: itemIdSchema,
    unitInstanceId: unitInstanceIdSchema,
  }),
  z.strictObject({
    ...commandBase,
    type: z.literal("unequip_item"),
    itemId: itemIdSchema,
    unitInstanceId: unitInstanceIdSchema,
  }),
  z.strictObject({
    ...commandBase,
    type: z.literal("select_augment"),
    augmentId: augmentIdSchema,
  }),
  z.strictObject({
    ...commandBase,
    type: z.literal("draft_pick"),
    offerIndex: z.number().int().nonnegative(),
  }),
  z.strictObject({
    ...commandBase,
    type: z.literal("choose_encounter_option"),
    optionId: z.string().min(1),
  }),
]);

export type PlayerCommand = z.infer<typeof playerCommandSchema>;

export const COMMAND_TYPES = [
  "ready",
  "buy_unit",
  "sell_unit",
  "move_unit",
  "swap_units",
  "refresh_shop",
  "set_shop_lock",
  "buy_experience",
  "equip_item",
  "unequip_item",
  "select_augment",
  "draft_pick",
  "choose_encounter_option",
] as const;

export type PlayerCommandType = (typeof COMMAND_TYPES)[number];

export interface CommandAck {
  readonly commandId: z.infer<typeof commandIdSchema>;
  readonly sequence: number;
  readonly accepted: boolean;
  readonly reason: string | null;
}

export const commandAckSchema = z.strictObject({
  commandId: commandIdSchema,
  sequence: z.number().int().nonnegative(),
  accepted: z.boolean(),
  reason: z.string().nullable(),
});

export const championPurchaseIntentSchema = z.strictObject({
  championId: championIdSchema,
  shopSlotIndex: z.number().int().nonnegative(),
});
