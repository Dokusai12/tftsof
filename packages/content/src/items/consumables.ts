import type { ItemCatalogueEntry } from "./types.js";

function consumable(entry: ItemCatalogueEntry): ItemCatalogueEntry {
  return entry;
}

export const CINDERWELL_CONSUMABLES: readonly ItemCatalogueEntry[] = [
  consumable({
    id: "cinderwell-reforge-shears",
    name: "Reforge Shears",
    category: "consumable",
    role: "consumable",
    effectHandlerId: "cinderwell.item.reforge_shears",
    description:
      "Planning use: remove every item from the target champion and return those items to the item bench.",
    implemented: true,
    unique: false,
    recipe: null,
    emblemTraitId: null,
  }),
  consumable({
    id: "cinderwell-kiln-duplicator",
    name: "Kiln Duplicator",
    category: "consumable",
    role: "consumable",
    effectHandlerId: "cinderwell.item.kiln_duplicator",
    description:
      "Planning use: duplicate the target component onto the item bench. Completed items cannot be duplicated.",
    implemented: true,
    unique: false,
    recipe: null,
    emblemTraitId: null,
  }),
  consumable({
    id: "cinderwell-cinder-ingot",
    name: "Cinder Ingot",
    category: "consumable",
    role: "consumable",
    effectHandlerId: "cinderwell.item.cinder_ingot",
    description: "Planning use: grant the player 3 gold.",
    implemented: true,
    unique: false,
    recipe: null,
    emblemTraitId: null,
  }),
  consumable({
    id: "cinderwell-champion-duplicator",
    name: "Champion Duplicator",
    category: "consumable",
    role: "consumable",
    effectHandlerId: "cinderwell.item.champion_duplicator",
    description:
      "Planning use: create a 1-star copy of a champion whose cost is 3 or less, if the bench has room.",
    implemented: true,
    unique: false,
    recipe: null,
    emblemTraitId: null,
  }),
  consumable({
    id: "cinderwell-item-reforge",
    name: "Item Reforge",
    category: "consumable",
    role: "consumable",
    effectHandlerId: "cinderwell.item.item_reforge",
    description:
      "Planning use: replace the target completed item with a different completed item of the same recipe size.",
    implemented: true,
    unique: false,
    recipe: null,
    emblemTraitId: null,
  }),
  consumable({
    id: "cinderwell-lucky-cinder-chest",
    name: "Lucky Cinder Chest",
    category: "consumable",
    role: "consumable",
    effectHandlerId: "cinderwell.item.lucky_cinder_chest",
    description:
      "Planning use: grant one completed item chosen by a deterministic roll from the completed catalogue.",
    implemented: true,
    unique: false,
    recipe: null,
    emblemTraitId: null,
  }),
  consumable({
    id: "cinderwell-training-post",
    name: "Training Post",
    category: "consumable",
    role: "consumable",
    effectHandlerId: "cinderwell.item.training_post",
    description:
      "Planning use: place a training dummy with 650 health on an empty bench or board hex.",
    implemented: true,
    unique: false,
    recipe: null,
    emblemTraitId: null,
  }),
  consumable({
    id: "cinderwell-magnetic-loom",
    name: "Magnetic Loom",
    category: "consumable",
    role: "consumable",
    effectHandlerId: "cinderwell.item.magnetic_loom",
    description:
      "Planning use: combine the first legal component pair on the item bench into its completed item.",
    implemented: true,
    unique: false,
    recipe: null,
    emblemTraitId: null,
  }),
];
