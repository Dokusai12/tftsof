import { augmentIdSchema, contentPackIdSchema, versionStringSchema } from "@cinderwell/protocol";

import type { AugmentDefinition } from "../schemas/definitions.js";
import type { ContentPack } from "../schemas/pack.js";
import { CINDERWELL_AUGMENT_CATALOGUE } from "./catalogue.js";
import {
  CINDERWELL_AUGMENT_PACK_ID,
  CINDERWELL_AUGMENT_PACK_VERSION,
} from "./design-targets.js";

export function toAugmentDefinition(
  entry: (typeof CINDERWELL_AUGMENT_CATALOGUE)[number],
): AugmentDefinition {
  return {
    id: augmentIdSchema.parse(entry.id),
    name: entry.name,
    effectHandlerId: entry.effectHandlerId,
    changesMatchRules: entry.changesMatchRules,
  };
}

export const CINDERWELL_AUGMENT_DEFINITIONS: readonly AugmentDefinition[] =
  CINDERWELL_AUGMENT_CATALOGUE.map(toAugmentDefinition);

export const CINDERWELL_AUGMENT_PACK: ContentPack = {
  packId: contentPackIdSchema.parse(CINDERWELL_AUGMENT_PACK_ID),
  packVersion: versionStringSchema.parse(CINDERWELL_AUGMENT_PACK_VERSION),
  displayName: "Cinderwell Augments",
  status: "in_development",
  provenance:
    "Independently authored original Cinderwell augments. Catalogue breadth follows the labelled 346 Data Dragon augment catalogue count, not an official new-augment total. Not Riot content and not copied augment names or effects.",
  ruleset: {
    rulesetVersion: versionStringSchema.parse("0.0.0-unfrozen"),
    shopOfferCount: 5,
    benchSlotCount: 9,
    boardColumns: 7,
    deploymentRowsPerPlayer: 4,
    shopOddsByLevel: [],
    notes:
      "Augment offer rounds 2-1, 3-2, and 4-2 are a researched schedule reference. This pack does not implement match offers. Tiers live in the companion catalogue because the shared augment schema has no tier field.",
  },
  champions: [],
  traits: [],
  items: [],
  augments: [...CINDERWELL_AUGMENT_DEFINITIONS],
  encounters: [],
  balance: {
    notes:
      "Augment numbers are original labelled placeholders, not sourced balance. Item grants use generic kinds because item files were out of scope.",
  },
};

export function augmentPackJson(): unknown {
  return JSON.parse(JSON.stringify(CINDERWELL_AUGMENT_PACK)) as unknown;
}
