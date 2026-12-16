import { contentPackIdSchema, versionStringSchema } from "@cinderwell/protocol";
import { z } from "zod";

import {
  CONTENT_PACK_STATUSES,
  augmentDefinitionSchema,
  balanceTablesSchema,
  championDefinitionSchema,
  encounterDefinitionSchema,
  itemDefinitionSchema,
  rulesetDefinitionSchema,
  traitDefinitionSchema,
  type AugmentDefinition,
  type BalanceTables,
  type ChampionDefinition,
  type ContentPackStatus,
  type EncounterDefinition,
  type ItemDefinition,
  type RulesetDefinition,
  type TraitDefinition,
} from "./definitions.js";

export interface ContentPack {
  readonly packId: z.infer<typeof contentPackIdSchema>;
  readonly packVersion: z.infer<typeof versionStringSchema>;
  readonly displayName: string;
  readonly status: ContentPackStatus;
  readonly provenance: string;
  readonly ruleset: RulesetDefinition;
  readonly champions: readonly ChampionDefinition[];
  readonly traits: readonly TraitDefinition[];
  readonly items: readonly ItemDefinition[];
  readonly augments: readonly AugmentDefinition[];
  readonly encounters: readonly EncounterDefinition[];
  readonly balance: BalanceTables;
}

export const contentPackSchema = z.strictObject({
  packId: contentPackIdSchema,
  packVersion: versionStringSchema,
  displayName: z.string().min(1),
  status: z.enum(CONTENT_PACK_STATUSES),
  provenance: z.string().min(1),
  ruleset: rulesetDefinitionSchema,
  champions: z.array(championDefinitionSchema),
  traits: z.array(traitDefinitionSchema),
  items: z.array(itemDefinitionSchema),
  augments: z.array(augmentDefinitionSchema),
  encounters: z.array(encounterDefinitionSchema),
  balance: balanceTablesSchema,
});
