import { championIdSchema, contentPackIdSchema, traitIdSchema, versionStringSchema } from "@cinderwell/protocol";

import type { ChampionDefinition } from "../schemas/definitions.js";
import type { ContentPack } from "../schemas/pack.js";
import { CINDERWELL_ROSTER_CATALOGUE } from "./champions.js";
import {
  CINDERWELL_ROSTER_PACK_ID,
  CINDERWELL_ROSTER_PACK_VERSION,
} from "./design-targets.js";
import { cinderwellProgressionEncounterDefinitions } from "../progression/catalogue.js";
import { CINDERWELL_TRAITS } from "./traits.js";

export function toChampionDefinition(
  entry: (typeof CINDERWELL_ROSTER_CATALOGUE)[number],
): ChampionDefinition {
  return {
    id: championIdSchema.parse(entry.id),
    name: entry.name,
    cost: entry.cost,
    traitIds: entry.traitIds.map((traitId) => traitIdSchema.parse(traitId)),
    abilityHandlerId: entry.abilityHandlerId,
    unlockable: entry.unlockable,
  };
}

export const CINDERWELL_ROSTER_PACK: ContentPack = {
  packId: contentPackIdSchema.parse(CINDERWELL_ROSTER_PACK_ID),
  packVersion: versionStringSchema.parse(CINDERWELL_ROSTER_PACK_VERSION),
  displayName: "Cinderwell Roster",
  status: "in_development",
  provenance:
    "Independently authored original Cinderwell champions, traits, and ability handlers. Catalogue breadth follows labelled design targets from researched reference counts. Not Riot content and not copied champion stats.",
  ruleset: {
    rulesetVersion: versionStringSchema.parse("0.0.0-unfrozen"),
    shopOfferCount: 5,
    benchSlotCount: 9,
    boardColumns: 7,
    deploymentRowsPerPlayer: 4,
    shopOddsByLevel: [],
    notes:
      "Cost spread is a labelled design target: 1-cost 15, 2-cost 18, 3-cost 16, 4-cost 22, 5-cost 19, 7-cost 4. Shop odds rows stay empty until the economy package publishes sourced tables into content.",
  },
  champions: CINDERWELL_ROSTER_CATALOGUE.map(toChampionDefinition),
  traits: CINDERWELL_TRAITS,
  items: [],
  augments: [],
  encounters: cinderwellProgressionEncounterDefinitions(),
  balance: {
    notes:
      "Champion combat stats are omitted because the shared champion schema has no stats fields. No reference champion stats were copied. Ability numbers in content handlers are original labelled placeholders, not sourced balance. Unlock, quest, PvE, loot, and draft numbers live in the progression catalogue and are labelled assumptions.",
  },
};

export function rosterPackJson(): unknown {
  return JSON.parse(JSON.stringify(CINDERWELL_ROSTER_PACK)) as unknown;
}
