import type { EncounterDefinition } from "../schemas/definitions.js";
import { encounterIdSchema } from "@cinderwell/protocol";

import { CINDERWELL_DRAFT_RULES } from "./draft.js";
import { CINDERWELL_OPENING_ENCOUNTERS } from "./encounters.js";
import { CINDERWELL_LOOT_TABLE } from "./loot.js";
import { CINDERWELL_PVE_ENCOUNTERS, CINDERWELL_PVE_ENEMY_TYPES } from "./pve.js";
import { CINDERWELL_SET_QUESTS, CINDERWELL_UNIQUE_TRAIT_IDS } from "./quests.js";
import type { CinderwellProgressionContent } from "./types.js";
import { CINDERWELL_UNLOCK_QUESTS } from "./unlocks.js";

export const CINDERWELL_PROGRESSION: CinderwellProgressionContent = {
  unlockQuests: CINDERWELL_UNLOCK_QUESTS,
  setQuests: CINDERWELL_SET_QUESTS,
  openingEncounters: CINDERWELL_OPENING_ENCOUNTERS,
  pveEnemyTypes: CINDERWELL_PVE_ENEMY_TYPES,
  pveEncounters: CINDERWELL_PVE_ENCOUNTERS,
  lootTable: CINDERWELL_LOOT_TABLE,
  draftRules: CINDERWELL_DRAFT_RULES,
  uniqueTraitIds: CINDERWELL_UNIQUE_TRAIT_IDS,
};

export function cinderwellProgressionEncounterDefinitions(): EncounterDefinition[] {
  const opening = CINDERWELL_OPENING_ENCOUNTERS.map((encounter) => ({
    id: encounterIdSchema.parse(encounter.id),
    name: encounter.name,
    kind: "opening" as const,
  }));
  const pve = CINDERWELL_PVE_ENCOUNTERS.map((encounter) => ({
    id: encounterIdSchema.parse(encounter.id),
    name: encounter.name,
    kind: "pve" as const,
  }));
  const loot = [
    {
      id: encounterIdSchema.parse("cinderwell-loot-pve"),
      name: "Cinderwell PvE loot",
      kind: "loot" as const,
    },
  ];
  const quests = [
    ...CINDERWELL_UNLOCK_QUESTS.map((quest) => ({
      id: encounterIdSchema.parse(`cinderwell-unlock-${quest.championId.replace("cinderwell-", "")}`),
      name: quest.name,
      kind: "quest" as const,
    })),
    ...CINDERWELL_SET_QUESTS.map((quest) => ({
      id: encounterIdSchema.parse(quest.id),
      name: quest.name,
      kind: "quest" as const,
    })),
  ];
  return [...opening, ...pve, ...loot, ...quests];
}
