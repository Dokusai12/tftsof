import type { TraitPaletteId } from "./palettes.js";

export const SILHOUETTE_ARCHETYPES = [
  "wick",
  "kettle",
  "hopper",
  "vine",
  "sprite",
  "runner",
  "bow",
  "scribe",
  "seer",
  "tank",
  "lens",
  "brute",
  "bloom",
  "sovereign",
  "colossus",
  "leviathan",
  "bailiff",
  "oracle",
  "mite",
] as const;

export type SilhouetteArchetype = (typeof SILHOUETTE_ARCHETYPES)[number];

export const SILHOUETTE_ACCESSORIES = [
  "staff",
  "rivets",
  "glass_fins",
  "tide_blade",
  "sap_vial",
  "bark",
  "needles",
  "paper",
  "coin_dagger",
  "writ",
  "glare",
  "sand_shield",
  "rime_jaw",
  "cold_scroll",
  "moon_pod",
  "ember_blades",
  "latch",
  "hook",
  "salt_staff",
  "bark_staff",
  "thorns",
  "longbow",
  "wind_fan",
  "well_ward",
  "veil",
  "thread",
  "mirage_blade",
  "ice_ward",
  "hail_bow",
  "sap_knife",
  "twin_pod",
  "choir_pipes",
  "glass_well",
  "censer",
  "anvil",
  "tether",
  "needle_bow",
  "heartroot",
  "loom_blade",
  "cloud_veil",
  "gavel",
  "ledger",
  "lens",
  "false_body",
  "frost_charge",
  "ice_line",
  "briar",
  "lace",
  "foil",
  "cage_spark",
  "door",
  "riposte",
  "tide_crown",
  "pressure",
  "canticle",
  "bloomwell",
  "skylance",
  "sheet_lightning",
  "crush_gavel",
  "mask",
  "sundial",
  "shard_fan",
  "rime_wall",
  "omen",
  "fruit_bomb",
  "petal_mask",
  "split_heat",
  "refract",
  "updraft",
  "grove_hatch",
  "noon_shield",
  "quake_crown",
  "undertow_script",
  "choir_bloom",
  "lattice",
  "court_lock",
  "zenith_bow",
  "winter_crown",
  "orchard_wake",
  "deep_well",
  "spectrum",
  "spark_host",
  "crown_anvil",
  "horizon",
  "court_cut",
  "grove_bastion",
  "verdict",
  "hearth_duel",
  "night_vigil",
  "throne",
  "city_bell",
  "glass_bow",
  "edict_staff",
  "sun_halo",
  "wick_spark",
  "kiln_plate",
  "adept_flame",
  "vault_door",
  "prism_heart",
  "mite_shell",
] as const;

export type SilhouetteAccessory = (typeof SILHOUETTE_ACCESSORIES)[number];

export interface SilhouetteRecipe {
  readonly championId: string;
  readonly name: string;
  readonly cost: number;
  readonly archetype: SilhouetteArchetype;
  readonly palette: TraitPaletteId;
  readonly accessory: SilhouetteAccessory;
  readonly scale: number;
  readonly finishedArt: false;
}

function recipe(
  championId: string,
  name: string,
  cost: number,
  archetype: SilhouetteArchetype,
  palette: TraitPaletteId,
  accessory: SilhouetteAccessory,
): SilhouetteRecipe {
  const scale = cost >= 7 ? 2.28 : cost >= 5 ? 2.02 : cost >= 4 ? 1.9 : cost >= 3 ? 1.8 : cost >= 2 ? 1.72 : 1.66;
  return { championId, name, cost, archetype, palette, accessory, scale, finishedArt: false };
}

/** Original Cinderwell roster presentation recipes. Unfinished stylized silhouettes, not finished character models. */
export const CINDERWELL_ROSTER_SILHOUETTES: readonly SilhouetteRecipe[] = [
  recipe("cinderwell-wicklet", "Wicklet", 1, "wick", "kilnborn", "staff"),
  recipe("cinderwell-brasslet", "Brasslet", 1, "kettle", "kilnborn", "rivets"),
  recipe("cinderwell-glasskip", "Glasskip", 1, "hopper", "tideglass", "glass_fins"),
  recipe("cinderwell-foamstep", "Foamstep", 1, "runner", "tideglass", "tide_blade"),
  recipe("cinderwell-sapweaver", "Sapweaver", 1, "vine", "rootchoir", "sap_vial"),
  recipe("cinderwell-mossanvil", "Mossanvil", 1, "tank", "rootchoir", "bark"),
  recipe("cinderwell-loomkit", "Loomkit", 1, "runner", "skyloom", "needles"),
  recipe("cinderwell-draftpage", "Draftpage", 1, "scribe", "skyloom", "paper"),
  recipe("cinderwell-hollowpip", "Hollowpip", 1, "runner", "hollowcourt", "coin_dagger"),
  recipe("cinderwell-courtmote", "Courtmote", 1, "scribe", "hollowcourt", "writ"),
  recipe("cinderwell-sunmote", "Sunmote", 1, "bow", "sunvein", "glare"),
  recipe("cinderwell-dunewick", "Dunewick", 1, "tank", "sunvein", "sand_shield"),
  recipe("cinderwell-frostnib", "Frostnib", 1, "brute", "frostkiln", "rime_jaw"),
  recipe("cinderwell-rimepage", "Rimepage", 1, "scribe", "frostkiln", "cold_scroll"),
  recipe("cinderwell-nightseed", "Nightseed", 1, "sprite", "nightorchard", "moon_pod"),
  recipe("cinderwell-kilnrunner", "Kilnrunner", 2, "runner", "kilnborn", "ember_blades"),
  recipe("cinderwell-cinderlatch", "Cinderlatch", 2, "runner", "kilnborn", "latch"),
  recipe("cinderwell-tidehook", "Tidehook", 2, "tank", "tideglass", "hook"),
  recipe("cinderwell-brinecantor", "Brinecantor", 2, "seer", "tideglass", "salt_staff"),
  recipe("cinderwell-rootcant", "Rootcant", 2, "seer", "rootchoir", "bark_staff"),
  recipe("cinderwell-thornstep", "Thornstep", 2, "runner", "rootchoir", "thorns"),
  recipe("cinderwell-skyreel", "Skyreel", 2, "bow", "skyloom", "longbow"),
  recipe("cinderwell-galebind", "Galebind", 2, "scribe", "skyloom", "wind_fan"),
  recipe("cinderwell-hollowfactor", "Hollowfactor", 2, "tank", "hollowcourt", "well_ward"),
  recipe("cinderwell-veilscrivener", "Veilscrivener", 2, "seer", "hollowcourt", "veil"),
  recipe("cinderwell-sunthread", "Sunthread", 2, "seer", "sunvein", "thread"),
  recipe("cinderwell-miragepick", "Miragepick", 2, "runner", "sunvein", "mirage_blade"),
  recipe("cinderwell-rimeward", "Rimeward", 2, "tank", "frostkiln", "ice_ward"),
  recipe("cinderwell-hailquill", "Hailquill", 2, "bow", "frostkiln", "hail_bow"),
  recipe("cinderwell-orchardknife", "Orchardknife", 2, "runner", "nightorchard", "sap_knife"),
  recipe("cinderwell-duskpod", "Duskpod", 2, "sprite", "nightorchard", "twin_pod"),
  recipe("cinderwell-brasschoir", "Brasschoir", 2, "seer", "kilnborn", "choir_pipes"),
  recipe("cinderwell-glasswell", "Glasswell", 2, "tank", "tideglass", "glass_well"),
  recipe("cinderwell-forgecantor", "Forgecantor", 3, "seer", "kilnborn", "censer"),
  recipe("cinderwell-anvilwake", "Anvilwake", 3, "brute", "kilnborn", "anvil"),
  recipe("cinderwell-reefbinder", "Reefbinder", 3, "tank", "tideglass", "tether"),
  recipe("cinderwell-canopyshot", "Canopyshot", 3, "bow", "rootchoir", "needle_bow"),
  recipe("cinderwell-grovewarden", "Grovewarden", 3, "tank", "rootchoir", "heartroot"),
  recipe("cinderwell-loommarshal", "Loommarshal", 3, "runner", "skyloom", "loom_blade"),
  recipe("cinderwell-cloudbinder", "Cloudbinder", 3, "seer", "skyloom", "cloud_veil"),
  recipe("cinderwell-courtbailiff", "Courtbailiff", 3, "tank", "hollowcourt", "gavel"),
  recipe("cinderwell-nightledger", "Nightledger", 3, "seer", "hollowcourt", "ledger"),
  recipe("cinderwell-dunelens", "Dunelens", 3, "lens", "sunvein", "lens"),
  recipe("cinderwell-heatmirage", "Heatmirage", 3, "seer", "sunvein", "false_body"),
  recipe("cinderwell-kilnrime", "Kilnrime", 3, "brute", "frostkiln", "frost_charge"),
  recipe("cinderwell-northloom", "Northloom", 3, "runner", "frostkiln", "ice_line"),
  recipe("cinderwell-thornchoir", "Thornchoir", 3, "seer", "nightorchard", "briar"),
  recipe("cinderwell-moonlace", "Moonlace", 3, "seer", "nightorchard", "lace"),
  recipe("cinderwell-tidefoil", "Tidefoil", 3, "runner", "tideglass", "foil"),
  recipe("cinderwell-firstspark", "Firstspark", 4, "seer", "kilnborn", "cage_spark"),
  recipe("cinderwell-vaultkiln", "Vaultkiln", 4, "tank", "kilnborn", "door"),
  recipe("cinderwell-emberduelist", "Emberduelist", 4, "runner", "kilnborn", "riposte"),
  recipe("cinderwell-harborcrown", "Harborcrown", 4, "bow", "tideglass", "tide_crown"),
  recipe("cinderwell-deepglass", "Deepglass", 4, "brute", "tideglass", "pressure"),
  recipe("cinderwell-choirthorn", "Choirthorn", 4, "scribe", "rootchoir", "canticle"),
  recipe("cinderwell-groveheart", "Groveheart", 4, "bloom", "rootchoir", "bloomwell"),
  recipe("cinderwell-highloom", "Highloom", 4, "bow", "skyloom", "skylance"),
  recipe("cinderwell-stormpage", "Stormpage", 4, "scribe", "skyloom", "sheet_lightning"),
  recipe("cinderwell-courtregent", "Courtregent", 4, "brute", "hollowcourt", "crush_gavel"),
  recipe("cinderwell-maskrunner", "Maskrunner", 4, "runner", "hollowcourt", "mask"),
  recipe("cinderwell-sundialist", "Sundialist", 4, "tank", "sunvein", "sundial"),
  recipe("cinderwell-glassdune", "Glassdune", 4, "bow", "sunvein", "shard_fan"),
  recipe("cinderwell-frostmarshal", "Frostmarshal", 4, "tank", "frostkiln", "rime_wall"),
  recipe("cinderwell-rimeoracle", "Rimeoracle", 4, "seer", "frostkiln", "omen"),
  recipe("cinderwell-nightregent", "Nightregent", 4, "brute", "nightorchard", "fruit_bomb"),
  recipe("cinderwell-bloomknife", "Bloomknife", 4, "runner", "nightorchard", "petal_mask"),
  recipe("cinderwell-prismkiln", "Prismkiln", 4, "seer", "kilnborn", "split_heat"),
  recipe("cinderwell-tideprism", "Tideprism", 4, "seer", "tideglass", "refract"),
  recipe("cinderwell-skywell", "Skywell", 4, "tank", "skyloom", "updraft"),
  recipe("cinderwell-rootkindle", "Rootkindle", 4, "sprite", "rootchoir", "grove_hatch"),
  recipe("cinderwell-sunwarden", "Sunwarden", 4, "tank", "sunvein", "noon_shield"),
  recipe("cinderwell-kilnsovereign", "Kilnsovereign", 5, "sovereign", "kilnborn", "quake_crown"),
  recipe("cinderwell-tideoracle", "Tideoracle", 5, "sovereign", "tideglass", "undertow_script"),
  recipe("cinderwell-rootmother", "Rootmother", 5, "sovereign", "rootchoir", "choir_bloom"),
  recipe("cinderwell-skyarchitect", "Skyarchitect", 5, "sovereign", "skyloom", "lattice"),
  recipe("cinderwell-hollowduke", "Hollowduke", 5, "sovereign", "hollowcourt", "court_lock"),
  recipe("cinderwell-sunmarshal", "Sunmarshal", 5, "sovereign", "sunvein", "zenith_bow"),
  recipe("cinderwell-frostqueen", "Frostqueen", 5, "sovereign", "frostkiln", "winter_crown"),
  recipe("cinderwell-nightmatron", "Nightmatron", 5, "sovereign", "nightorchard", "orchard_wake"),
  recipe("cinderwell-wellheart", "Wellheart", 5, "sovereign", "tideglass", "deep_well"),
  recipe("cinderwell-prismwright", "Prismwright", 5, "sovereign", "skyloom", "spectrum"),
  recipe("cinderwell-kindleseer", "Kindleseer", 5, "sovereign", "kilnborn", "spark_host"),
  recipe("cinderwell-anvilcrown", "Anvilcrown", 5, "sovereign", "frostkiln", "crown_anvil"),
  recipe("cinderwell-farhearth", "Farhearth", 5, "sovereign", "sunvein", "horizon"),
  recipe("cinderwell-veinlord", "Veinlord", 5, "sovereign", "hollowcourt", "court_cut"),
  recipe("cinderwell-bastionwell", "Bastionwell", 5, "sovereign", "rootchoir", "grove_bastion"),
  recipe("cinderwell-hexcrown", "Hexcrown", 5, "sovereign", "hollowcourt", "verdict"),
  recipe("cinderwell-duelhearth", "Duelhearth", 5, "sovereign", "kilnborn", "hearth_duel"),
  recipe("cinderwell-hearthsaint", "Hearthsaint", 5, "sovereign", "nightorchard", "night_vigil"),
  recipe("cinderwell-cinderthrone", "Cinderthrone", 5, "sovereign", "frostkiln", "throne"),
  recipe("cinderwell-vesperkiln", "Vesperkiln", 7, "colossus", "firsthearth", "city_bell"),
  recipe("cinderwell-aurelglass", "Aurelglass", 7, "leviathan", "glasscrown", "glass_bow"),
  recipe("cinderwell-umbrabailiff", "Umbrabailiff", 7, "bailiff", "hollowregent", "edict_staff"),
  recipe("cinderwell-solwell", "Solwell", 7, "oracle", "sunwell", "sun_halo"),
];

export const SLICE_SILHOUETTES: readonly SilhouetteRecipe[] = [
  recipe("cinderwell-ashling", "Ashling", 1, "wick", "slice", "wick_spark"),
  recipe("cinderwell-wick-scout", "Wick Scout", 1, "runner", "slice", "staff"),
  recipe("cinderwell-kiln-guard", "Kiln Guard", 1, "kettle", "slice", "kiln_plate"),
  recipe("cinderwell-cinder-adept", "Cinder Adept", 1, "seer", "slice", "adept_flame"),
  recipe("cinderwell-forge-warden", "Forge Warden", 2, "tank", "slice", "anvil"),
  recipe("cinderwell-vault-keeper", "Vault Keeper", 3, "tank", "slice", "vault_door"),
  recipe("cinderwell-hearth-legend", "Hearth Legend", 4, "sovereign", "slice", "quake_crown"),
  recipe("cinderwell-prism-titan", "Prism Titan", 5, "colossus", "slice", "prism_heart"),
  recipe("cinderwell-cinder-mite", "Cinder Mite", 1, "mite", "slice", "mite_shell"),
];

const BY_ID = new Map<string, SilhouetteRecipe>(
  [...CINDERWELL_ROSTER_SILHOUETTES, ...SLICE_SILHOUETTES].map((entry) => [entry.championId, entry]),
);

const BY_NAME = new Map<string, SilhouetteRecipe>(
  [...CINDERWELL_ROSTER_SILHOUETTES, ...SLICE_SILHOUETTES].map((entry) => [entry.name.toLowerCase(), entry]),
);

export const FALLBACK_SILHOUETTE: SilhouetteRecipe = recipe(
  "cinderwell-unmapped",
  "Unmapped Kiln Token",
  1,
  "kettle",
  "slice",
  "rivets",
);

function lookupChampionId(championId: string): SilhouetteRecipe | undefined {
  const direct = BY_ID.get(championId);
  if (direct !== undefined) {
    return direct;
  }
  const prefixed = championId.startsWith("cinderwell-") ? championId : `cinderwell-${championId}`;
  return BY_ID.get(prefixed);
}

export function resolveSilhouette(championId?: string, label?: string): SilhouetteRecipe {
  if (championId !== undefined && championId.length > 0) {
    const byId = lookupChampionId(championId);
    if (byId !== undefined) {
      return byId;
    }
  }
  if (label !== undefined) {
    const byName = BY_NAME.get(label.toLowerCase());
    if (byName !== undefined) {
      return byName;
    }
    const byLabelId = lookupChampionId(label);
    if (byLabelId !== undefined) {
      return byLabelId;
    }
  }
  return FALLBACK_SILHOUETTE;
}

export function rosterSilhouetteCount(): number {
  return CINDERWELL_ROSTER_SILHOUETTES.length;
}
