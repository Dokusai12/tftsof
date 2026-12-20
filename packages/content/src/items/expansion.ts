import type { ItemCatalogueEntry, ItemRole } from "./types.js";

function entry(item: ItemCatalogueEntry): ItemCatalogueEntry {
  return item;
}

function radiant(
  slug: string,
  name: string,
  role: ItemRole,
  description: string,
): ItemCatalogueEntry {
  return entry({
    id: `cinderwell-cinderforged-${slug}`,
    name: `Cinderforged ${name}`,
    category: "radiant",
    role,
    effectHandlerId: `cinderwell.item.cinderforged_${slug.replaceAll("-", "_")}`,
    description,
    implemented: true,
    unique: true,
    recipe: null,
    emblemTraitId: null,
  });
}

function artifact(
  slug: string,
  name: string,
  description: string,
): ItemCatalogueEntry {
  return entry({
    id: `cinderwell-${slug}`,
    name,
    category: "artifact",
    role: "special",
    effectHandlerId: `cinderwell.item.${slug.replaceAll("-", "_")}`,
    description,
    implemented: true,
    unique: true,
    recipe: null,
    emblemTraitId: null,
  });
}

function consumable(
  slug: string,
  name: string,
  description: string,
): ItemCatalogueEntry {
  return entry({
    id: `cinderwell-${slug}`,
    name,
    category: "consumable",
    role: "consumable",
    effectHandlerId: `cinderwell.item.${slug.replaceAll("-", "_")}`,
    description,
    implemented: true,
    unique: false,
    recipe: null,
    emblemTraitId: null,
  });
}

export const CINDERWELL_EXTRA_RADIANTS: readonly ItemCatalogueEntry[] = [
  radiant("twinbark", "Twin Platebark", "defensive", "The holder gains 66 armor. At combat start, the holder gains a 280 health shield for 90 ticks."),
  radiant("twinglass", "Twin Wardglass", "defensive", "The holder gains 66 magic resist. Every 30 ticks, the holder gains a 140 health magic shield for 30 ticks."),
  radiant("twinember", "Twin Emberrod", "offensive", "The holder gains 66 ability power. After the first cast, the holder gains 35 more ability power for the rest of combat."),
  radiant("twincadence", "Twin Cadencebow", "offensive", "The holder gains 54% attack speed. Each attack adds a stack, up to 10. Each stack grants 5% attack speed."),
  radiant("twinlatch", "Twin Critlatch", "offensive", "The holder gains 40% critical strike chance and 30% dodge chance. A critical strike grants a 110 health shield for 25 ticks."),
  radiant("twinwell", "Twin Welltear", "mana", "The holder gains 60 starting mana and 22 mana after each attack. Taking damage grants 10 mana."),
  radiant("twinscale", "Twin Bracescale", "defensive", "The holder gains 480 maximum health. After taking a hit, the next hit deals 42 less damage."),
  radiant("rivetcleaver", "Rivetcleaver", "offensive", "The holder gains 28 attack damage and 34 armor. Attacks shred 14 armor from the target for 40 ticks."),
  radiant("glassbrand", "Glassbrand", "offensive", "The holder gains 28 attack damage and 34 magic resist. Attacks deal 38 bonus magic damage."),
  radiant("bloodkiln", "Bloodkiln", "offensive", "The holder gains 28 attack damage and 340 maximum health. The holder gains 28% omnivamp."),
  radiant("hexedge", "Hexedge", "offensive", "The holder gains 28 attack damage and 34 ability power. Each attack grants 5 ability power, up to 12 stacks."),
  radiant("critkiln", "Critkiln", "offensive", "The holder gains 28 attack damage, 22% critical strike chance, and 16% dodge chance. Critical strikes deal 85 bonus true damage."),
  radiant("manakiln", "Manakiln", "mana", "The holder gains 28 attack damage, 30 starting mana, and 12 mana after each attack. After a cast, the next attack gains 40 attack damage."),
  radiant("bracedge", "Bracedge", "offensive", "The holder gains 28 attack damage, 240 maximum health, and 18 damage reduction on the next 4 hits. The first attack after taking a hit deals 48 bonus physical damage."),
  radiant("twinward", "Twinward Plate", "defensive", "The holder gains 34 armor and 34 magic resist. At combat start, adjacent allies gain 20 armor and 20 magic resist."),
  radiant("barkheart", "Barkheart", "defensive", "The holder gains 34 armor and 340 maximum health. The first time the holder falls below 50% health, they gain a 320 health shield for 50 ticks."),
  radiant("platehex", "Platehex", "defensive", "The holder gains 34 armor and 34 ability power. Taking magic damage grants 12 ability power, up to 6 times."),
  radiant("cadenceplate", "Cadenceplate", "defensive", "The holder gains 34 armor and 28% attack speed. While the holder has a shield, attacks grant 10% attack speed for 20 ticks."),
  radiant("latchplate", "Latchplate", "defensive", "The holder gains 34 armor, 22% critical strike chance, and 16% dodge chance. A successful dodge grants 16 armor for 30 ticks."),
  radiant("wellplate", "Wellplate", "mana", "The holder gains 34 armor, 30 starting mana, and 12 mana after each attack. Taking physical damage grants 16 mana."),
  radiant("scaleplate", "Scaleplate", "defensive", "The holder gains 34 armor, 240 maximum health, and 18 damage reduction on the next 4 hits. Each reduced hit grants 10 armor, up to 5 stacks."),
  radiant("glassheart", "Glassheart", "defensive", "The holder gains 34 magic resist and 340 maximum health. Taking magic damage heals the holder for 26 health."),
  radiant("hexward", "Hexward", "defensive", "The holder gains 34 magic resist and 34 ability power. The first magic hit taken each combat is reduced by 130 damage."),
  radiant("cadenceward", "Cadenceward", "defensive", "The holder gains 34 magic resist and 28% attack speed. Taking magic damage grants 18% attack speed for 25 ticks."),
  radiant("latchward", "Latchward", "offensive", "The holder gains 34 magic resist, 22% critical strike chance, and 16% dodge chance. Critical strikes shred 16 magic resist from the target for 40 ticks."),
  radiant("wellglass", "Wellglass", "mana", "The holder gains 34 magic resist, 30 starting mana, and 12 mana after each attack. Taking magic damage grants 18 mana."),
  radiant("scaleward", "Scaleward", "defensive", "The holder gains 34 magic resist, 240 maximum health, and 18 damage reduction on the next 4 hits. Magic hits are reduced by 16 extra damage."),
  radiant("hearthhex", "Hearthhex", "offensive", "The holder gains 340 maximum health and 34 ability power. Each cast heals the holder for 44 health."),
  radiant("cadenceheart", "Cadenceheart", "offensive", "The holder gains 340 maximum health and 28% attack speed. For each 10% missing health, the holder gains 5% attack speed."),
  radiant("latchheart", "Latchheart", "offensive", "The holder gains 340 maximum health, 22% critical strike chance, and 16% dodge chance. Critical strikes heal the holder for 38 health."),
  radiant("wellheart", "Wellheart", "mana", "The holder gains 340 maximum health, 30 starting mana, and 12 mana after each attack. Healing the holder grants 16 mana."),
  radiant("scaleheart", "Scaleheart", "defensive", "The holder gains 560 maximum health and 18 damage reduction on the next 4 hits. After a reduced hit, the holder regenerates 22 health."),
  radiant("cadencehex", "Cadencehex", "mana", "The holder gains 34 ability power and 28% attack speed. Attacks grant 10 mana and 4 ability power."),
];

export const CINDERWELL_EXTRA_ARTIFACTS: readonly ItemCatalogueEntry[] = [
  artifact("brine-idol", "Brine Idol", "At combat start, the holder gains 26 magic resist and a 150 health shield for 40 ticks."),
  artifact("root-lantern", "Root Lantern", "At combat start, the lowest-health ally is healed for 90 health. The holder gains 70 maximum health."),
  artifact("gale-pennant", "Gale Pennant", "The holder gains 20% attack speed. The first attack of combat deals 45 bonus physical damage."),
  artifact("court-seal", "Court Seal", "At combat start, the nearest enemy is marked for execution while below 18% health."),
  artifact("sun-lens", "Sun Lens", "Attacks against isolated enemies deal 50 bonus magic damage. The holder gains 12 ability power."),
  artifact("rime-chalice", "Rime Chalice", "When the holder takes a hit, the attacker loses 8% attack speed for 20 ticks. The holder gains 16 armor."),
  artifact("night-bell", "Night Bell", "When the holder kills an enemy, living allies gain 8% attack speed for 25 ticks. The holder gains 90 maximum health."),
  artifact("twin-wick", "Twin Wick", "Every fifth attack deals 60 true damage to the current target. The holder gains 16 attack damage."),
  artifact("glass-anchor", "Glass Anchor", "The holder gains 40 armor."),
  artifact("sap-urn", "Sap Urn", "Every 25 ticks, the holder heals 22 health. The holder gains 110 maximum health."),
  artifact("loom-spindle", "Loom Spindle", "The holder gains 18 ability power. Each cast grants 4 ability power, up to 8 stacks."),
  artifact("ash-banner", "Ash Banner", "At combat start, living allies within two hexes gain 12 magic resist. The holder gains 14 magic resist."),
  artifact("cinder-gauntlet", "Cinder Gauntlet", "The holder gains 20% critical strike chance. Critical strikes restore 12 mana."),
  artifact("well-coin", "Well Coin", "The holder gains 25 starting mana. Every 18 ticks, the holder gains 10 mana."),
  artifact("scale-brooch", "Scale Brooch", "The next 5 hits taken deal 16 less damage. The holder gains 130 maximum health."),
  artifact("hex-nail", "Hex Nail", "Attacks shred 9 magic resist from the target for 35 ticks. The holder gains 14 ability power."),
  artifact("bark-totem", "Bark Totem", "At combat start, the holder gains a 210 health shield that lasts for the rest of combat."),
  artifact("spark-die", "Spark Die", "The holder gains 12% dodge chance. A successful dodge grants 20 attack damage for 15 ticks."),
  artifact("ledger-quill", "Ledger Quill", "The first cast of combat deals 70 magic damage to the current target. The holder gains 18 starting mana."),
  artifact("dune-horn", "Dune Horn", "At combat start, the farthest enemy takes 55 magic damage. The holder gains 10% attack speed."),
  artifact("frost-anvil", "Frost Anvil", "The holder gains 24 armor. After taking 3 hits, the holder stuns the nearest enemy for 10 ticks."),
  artifact("orchard-vial", "Orchard Vial", "The holder gains 15% omnivamp. Each kill heals the holder for 40 health."),
  artifact("prism-shard", "Prism Shard", "The holder gains 12 attack damage and 12 ability power. Attacks deal 12 bonus magic damage."),
  artifact("hearth-key", "Hearth Key", "The holder gains one extra item slot and 90 maximum health. Unique: one Hearth Key per champion."),
];

export const CINDERWELL_EXTRA_CONSUMABLES: readonly ItemCatalogueEntry[] = [
  consumable("hearth-ingot", "Hearth Ingot", "Planning use: grant the player 5 gold."),
  consumable("kiln-ingot", "Kiln Ingot", "Planning use: grant the player 8 gold."),
  consumable("cinder-cache", "Cinder Cache", "Planning use: grant the player 12 gold."),
  consumable("lesser-champion-duplicator", "Lesser Champion Duplicator", "Planning use: create a 1-star copy of a 1-cost champion, if the bench has room."),
  consumable("greater-champion-duplicator", "Greater Champion Duplicator", "Planning use: create a 1-star copy of a champion whose cost is 4 or less, if the bench has room."),
  consumable("emblem-reforge", "Emblem Reforge", "Planning use: replace the target emblem with a different emblem from the emblem catalogue."),
  consumable("component-chest", "Component Chest", "Planning use: grant one component chosen by a deterministic roll from the component catalogue."),
  consumable("radiant-chest", "Radiant Chest", "Planning use: grant one radiant item chosen by a deterministic roll from the radiant catalogue."),
  consumable("artifact-chest", "Artifact Chest", "Planning use: grant one artifact chosen by a deterministic roll from the artifact catalogue."),
  consumable("emblem-chest", "Emblem Chest", "Planning use: grant one emblem chosen by a deterministic roll from the emblem catalogue."),
  consumable("single-shears", "Single Shears", "Planning use: remove every item from the target champion and return those items to the item bench. Distinct from Reforge Shears by recording a use stack."),
  consumable("salvage-oil", "Salvage Oil", "Planning use: break the target completed item into its two recipe components."),
  consumable("master-kiln", "Master Kiln", "Planning use: upgrade the target completed item into its Cinderforged radiant version, if one exists."),
  consumable("traitloom-gift", "Traitloom Gift", "Planning use: grant one Traitloom component to the item bench."),
  consumable("loaded-cinder", "Loaded Cinder", "Planning use: grant gold equal to 2 plus the current planning tick modulo 4."),
  consumable("bench-magnet", "Bench Magnet", "Planning use: move the first item on the item bench onto the target champion if a slot is free."),
  consumable("dummy-recall", "Dummy Recall", "Planning use: place a training dummy with 0 health, which immediately leaves the board."),
  consumable("star-anvil", "Star Anvil", "Planning use: grant a 1-star copy of the target champion if the bench has room and the champion is 2-cost or less."),
];
