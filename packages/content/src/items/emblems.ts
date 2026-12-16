import type { ItemCatalogueEntry } from "./types.js";

function emblem(entry: ItemCatalogueEntry): ItemCatalogueEntry {
  return entry;
}

export const CINDERWELL_EMBLEMS: readonly ItemCatalogueEntry[] = [
  emblem({
    id: "cinderwell-kilnborn-emblem",
    name: "Kilnborn Emblem",
    category: "emblem",
    role: "emblem",
    effectHandlerId: "cinderwell.item.kilnborn_emblem",
    description:
      "The holder gains the Kilnborn trait and 18 attack damage. Counts toward Kilnborn breakpoints.",
    implemented: true,
    unique: true,
    recipe: ["cinderwell-traitloom", "cinderwell-kilnedge"],
    emblemTraitId: "cinderwell-kilnborn",
  }),
  emblem({
    id: "cinderwell-warden-emblem",
    name: "Warden Emblem",
    category: "emblem",
    role: "emblem",
    effectHandlerId: "cinderwell.item.warden_emblem",
    description:
      "The holder gains the Warden trait and 22 armor. Counts toward Warden breakpoints.",
    implemented: true,
    unique: true,
    recipe: ["cinderwell-traitloom", "cinderwell-platebark"],
    emblemTraitId: "cinderwell-warden",
  }),
  emblem({
    id: "cinderwell-wellward-emblem",
    name: "Wellward Emblem",
    category: "emblem",
    role: "emblem",
    effectHandlerId: "cinderwell.item.wellward_emblem",
    description:
      "The holder gains the Wellward trait and 22 magic resist. Counts toward Wellward breakpoints.",
    implemented: true,
    unique: true,
    recipe: ["cinderwell-traitloom", "cinderwell-wardglass"],
    emblemTraitId: "cinderwell-wellward",
  }),
  emblem({
    id: "cinderwell-hearthkeeper-emblem",
    name: "Hearthkeeper Emblem",
    category: "emblem",
    role: "emblem",
    effectHandlerId: "cinderwell.item.hearthkeeper_emblem",
    description:
      "The holder gains the Hearthkeeper trait and 220 maximum health. Counts toward Hearthkeeper breakpoints.",
    implemented: true,
    unique: true,
    recipe: ["cinderwell-traitloom", "cinderwell-hearthcore"],
    emblemTraitId: "cinderwell-hearthkeeper",
  }),
  emblem({
    id: "cinderwell-hexbinder-emblem",
    name: "Hexbinder Emblem",
    category: "emblem",
    role: "emblem",
    effectHandlerId: "cinderwell.item.hexbinder_emblem",
    description:
      "The holder gains the Hexbinder trait and 22 ability power. Counts toward Hexbinder breakpoints.",
    implemented: true,
    unique: true,
    recipe: ["cinderwell-traitloom", "cinderwell-emberrod"],
    emblemTraitId: "cinderwell-hexbinder",
  }),
  emblem({
    id: "cinderwell-longshot-emblem",
    name: "Longshot Emblem",
    category: "emblem",
    role: "emblem",
    effectHandlerId: "cinderwell.item.longshot_emblem",
    description:
      "The holder gains the Longshot trait and 18% attack speed. Counts toward Longshot breakpoints.",
    implemented: true,
    unique: true,
    recipe: ["cinderwell-traitloom", "cinderwell-cadencebow"],
    emblemTraitId: "cinderwell-longshot",
  }),
  emblem({
    id: "cinderwell-sparrer-emblem",
    name: "Sparrer Emblem",
    category: "emblem",
    role: "emblem",
    effectHandlerId: "cinderwell.item.sparrer_emblem",
    description:
      "The holder gains the Sparrer trait, 15% critical strike chance, and 12% dodge chance. Counts toward Sparrer breakpoints.",
    implemented: true,
    unique: true,
    recipe: ["cinderwell-traitloom", "cinderwell-critlatch"],
    emblemTraitId: "cinderwell-sparrer",
  }),
  emblem({
    id: "cinderwell-cinderseer-emblem",
    name: "Cinderseer Emblem",
    category: "emblem",
    role: "emblem",
    effectHandlerId: "cinderwell.item.cinderseer_emblem",
    description:
      "The holder gains the Cinderseer trait, 20 starting mana, and 8 mana after each attack. Counts toward Cinderseer breakpoints.",
    implemented: true,
    unique: true,
    recipe: ["cinderwell-traitloom", "cinderwell-welltear"],
    emblemTraitId: "cinderwell-cinderseer",
  }),
  emblem({
    id: "cinderwell-anvilkin-emblem",
    name: "Anvilkin Emblem",
    category: "emblem",
    role: "emblem",
    effectHandlerId: "cinderwell.item.anvilkin_emblem",
    description:
      "The holder gains the Anvilkin trait, 160 maximum health, and 12 damage reduction on the next 3 hits. Counts toward Anvilkin breakpoints.",
    implemented: true,
    unique: true,
    recipe: ["cinderwell-traitloom", "cinderwell-bracescale"],
    emblemTraitId: "cinderwell-anvilkin",
  }),
];
