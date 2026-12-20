import { contentPackIdSchema, itemIdSchema, versionStringSchema } from "@cinderwell/protocol";

import type { ItemDefinition } from "../schemas/definitions.js";
import type { ContentPack } from "../schemas/pack.js";
import { CINDERWELL_ITEM_CATALOGUE } from "./catalogue.js";
import { CINDERWELL_ITEM_PACK_ID, CINDERWELL_ITEM_PACK_VERSION } from "./design-targets.js";

export function toItemDefinition(entry: (typeof CINDERWELL_ITEM_CATALOGUE)[number]): ItemDefinition {
  return {
    id: itemIdSchema.parse(entry.id),
    name: entry.name,
    category: entry.category,
    effectHandlerId: entry.effectHandlerId,
  };
}

export const CINDERWELL_ITEM_PACK: ContentPack = {
  packId: contentPackIdSchema.parse(CINDERWELL_ITEM_PACK_ID),
  packVersion: versionStringSchema.parse(CINDERWELL_ITEM_PACK_VERSION),
  displayName: "Cinderwell Items",
  status: "in_development",
  provenance:
    "Independently authored original Cinderwell components, completed items, emblems, radiants, artifacts, and consumables. Not Riot content and not copied item names, recipes, or stats.",
  ruleset: {
    rulesetVersion: versionStringSchema.parse("0.0.0-unfrozen"),
    shopOfferCount: 5,
    benchSlotCount: 9,
    boardColumns: 7,
    deploymentRowsPerPlayer: 4,
    shopOddsByLevel: [],
    notes:
      "Item recipes live in the companion catalogue because the shared item schema has no recipe fields. Combat does not invoke item handlers yet.",
  },
  champions: [],
  traits: [],
  items: CINDERWELL_ITEM_CATALOGUE.map(toItemDefinition),
  augments: [],
  encounters: [],
  balance: {
    notes:
      "Item numbers are original labelled placeholders, not sourced balance. Descriptions, recipes, roles, and uniqueness live in the companion catalogue.",
  },
};

export function itemPackJson(): unknown {
  return JSON.parse(JSON.stringify(CINDERWELL_ITEM_PACK)) as unknown;
}
