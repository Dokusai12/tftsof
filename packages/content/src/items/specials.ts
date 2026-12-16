import type { ItemCatalogueEntry } from "./types.js";

function special(entry: ItemCatalogueEntry): ItemCatalogueEntry {
  return entry;
}

export const CINDERWELL_RADIANTS: readonly ItemCatalogueEntry[] = [
  special({
    id: "cinderwell-cinderforged-twinkiln",
    name: "Cinderforged Twin Kilnedge",
    category: "radiant",
    role: "offensive",
    effectHandlerId: "cinderwell.item.cinderforged_twinkiln",
    description:
      "The holder gains 54 attack damage. Every third attack deals 70 bonus true damage to the current target.",
    implemented: true,
    unique: true,
    recipe: null,
    emblemTraitId: null,
  }),
  special({
    id: "cinderwell-cinderforged-twinhearth",
    name: "Cinderforged Twin Hearthcore",
    category: "radiant",
    role: "defensive",
    effectHandlerId: "cinderwell.item.cinderforged_twinhearth",
    description:
      "The holder gains 660 maximum health. While below 50% health, the holder heals 32 health every 10 ticks.",
    implemented: true,
    unique: true,
    recipe: null,
    emblemTraitId: null,
  }),
  special({
    id: "cinderwell-cinderforged-wellhex",
    name: "Cinderforged Wellhex",
    category: "radiant",
    role: "mana",
    effectHandlerId: "cinderwell.item.cinderforged_wellhex",
    description:
      "The holder gains 40 ability power, 50 starting mana, and 12 mana after each attack. Every 15 ticks, the holder gains 12 mana.",
    implemented: true,
    unique: true,
    recipe: null,
    emblemTraitId: null,
  }),
  special({
    id: "cinderwell-cinderforged-kilnbow",
    name: "Cinderforged Kilnbow",
    category: "radiant",
    role: "offensive",
    effectHandlerId: "cinderwell.item.cinderforged_kilnbow",
    description:
      "The holder gains 28 attack damage and 28% attack speed. Every second attack cleaves 55 physical damage onto a second enemy.",
    implemented: true,
    unique: true,
    recipe: null,
    emblemTraitId: null,
  }),
];

export const CINDERWELL_ARTIFACTS: readonly ItemCatalogueEntry[] = [
  special({
    id: "cinderwell-twinloom-relic",
    name: "Twinloom Relic",
    category: "artifact",
    role: "special",
    effectHandlerId: "cinderwell.item.twinloom_relic",
    description:
      "The holder gains 12 armor and 12 magic resist. The holder also counts as one extra copy of their first listed trait.",
    implemented: true,
    unique: true,
    recipe: ["cinderwell-traitloom", "cinderwell-traitloom"],
    emblemTraitId: null,
  }),
  special({
    id: "cinderwell-cinder-crown",
    name: "Cinder Crown",
    category: "artifact",
    role: "special",
    effectHandlerId: "cinderwell.item.cinder_crown",
    description:
      "The holder gains one extra item slot and 10% attack speed. Unique: one Cinder Crown per champion.",
    implemented: true,
    unique: true,
    recipe: null,
    emblemTraitId: null,
  }),
  special({
    id: "cinderwell-ash-reliquary",
    name: "Ash Reliquary",
    category: "artifact",
    role: "special",
    effectHandlerId: "cinderwell.item.ash_reliquary",
    description:
      "At combat start, the holder becomes untargetable for 20 ticks and gains 15 magic resist.",
    implemented: true,
    unique: true,
    recipe: null,
    emblemTraitId: null,
  }),
  special({
    id: "cinderwell-glass-phylactery",
    name: "Glass Phylactery",
    category: "artifact",
    role: "special",
    effectHandlerId: "cinderwell.item.glass_phylactery",
    description:
      "The first time the holder dies, they revive with 280 health after 15 ticks. Unique: one Glass Phylactery per champion.",
    implemented: true,
    unique: true,
    recipe: null,
    emblemTraitId: null,
  }),
  special({
    id: "cinderwell-kiln-heart",
    name: "Kiln Heart",
    category: "artifact",
    role: "special",
    effectHandlerId: "cinderwell.item.kiln_heart",
    description:
      "At combat start, living allies within two hexes gain 18 armor. The holder gains 80 maximum health.",
    implemented: true,
    unique: true,
    recipe: null,
    emblemTraitId: null,
  }),
  special({
    id: "cinderwell-storm-loom",
    name: "Storm Loom",
    category: "artifact",
    role: "special",
    effectHandlerId: "cinderwell.item.storm_loom",
    description:
      "Attacks chain 40 magic damage to two additional enemies. The holder gains 12% attack speed.",
    implemented: true,
    unique: true,
    recipe: null,
    emblemTraitId: null,
  }),
  special({
    id: "cinderwell-orchard-seed",
    name: "Orchard Seed",
    category: "artifact",
    role: "special",
    effectHandlerId: "cinderwell.item.orchard_seed",
    description:
      "When the holder dies, a seedling with 220 health is summoned on the holder's hex. The holder gains 100 maximum health.",
    implemented: true,
    unique: true,
    recipe: null,
    emblemTraitId: null,
  }),
  special({
    id: "cinderwell-hollow-mask",
    name: "Hollow Mask",
    category: "artifact",
    role: "special",
    effectHandlerId: "cinderwell.item.hollow_mask",
    description:
      "The first enemy the holder hits is stunned for 12 ticks. The holder gains 14 attack damage.",
    implemented: true,
    unique: true,
    recipe: null,
    emblemTraitId: null,
  }),
];
