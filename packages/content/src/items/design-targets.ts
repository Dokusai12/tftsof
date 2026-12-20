/**
 * Catalogue breadth targets for original Cinderwell items.
 *
 * Counts follow labelled reference catalogue sizes from researched
 * mechanics notes. Names, recipes, and effects are original Cinderwell
 * authoring, not copied Riot item lists.
 *
 * Source: Project store docs/mechanics.md item catalogue notes.
 * DD 16.24.1 lists 170 item entries, 10 components, 37 radiants,
 * 32 artifacts, and 20 emblems. Full recipes were not published in
 * that file and were not copied.
 */
export const CINDERWELL_ITEM_DESIGN_TARGETS = {
  labelledReferenceItemCatalogue: 170,
  labelledReferenceComponentCount: 10,
  labelledReferenceRadiantCount: 37,
  labelledReferenceArtifactCount: 32,
  labelledReferenceEmblemCount: 20,
  componentCount: 10,
  completedCount: 45,
  emblemCount: 20,
  radiantCount: 37,
  artifactCount: 32,
  consumableCount: 26,
  totalCount: 170,
  labelledFrom:
    "docs/mechanics.md: 170 item catalogue entries, 10 components, 37 radiants, 32 artifacts, 20 emblems. Cinderwell authors original names, recipes, and effects. Completed count is the unordered pair matrix of the nine non-loom components. Remaining entries after those labelled groups are original consumables.",
} as const;

export const CINDERWELL_ITEM_PACK_ID = "cinderwell-items" as const;
export const CINDERWELL_ITEM_PACK_VERSION = "0.2.0-items" as const;

export const CINDERWELL_COMPONENT_IDS = [
  "cinderwell-kilnedge",
  "cinderwell-platebark",
  "cinderwell-wardglass",
  "cinderwell-hearthcore",
  "cinderwell-emberrod",
  "cinderwell-cadencebow",
  "cinderwell-critlatch",
  "cinderwell-welltear",
  "cinderwell-bracescale",
  "cinderwell-traitloom",
] as const;

export const CINDERWELL_REQUIRED_ORIGIN_EMBLEM_TRAITS = [
  "cinderwell-tideglass",
  "cinderwell-rootchoir",
  "cinderwell-skyloom",
  "cinderwell-hollowcourt",
  "cinderwell-sunvein",
  "cinderwell-frostkiln",
  "cinderwell-nightorchard",
] as const;
