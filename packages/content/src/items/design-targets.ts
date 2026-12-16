/**
 * Catalogue breadth targets for original Cinderwell items.
 *
 * Counts other than the labelled reference catalogue sizes are original
 * authoring choices for this pass. They are not copied Riot item lists.
 *
 * Source: Project store docs/mechanics.md item catalogue notes.
 * DD 16.24.1 lists 170 item entries and 10 components. Full recipes were
 * not published in that file and were not copied.
 */
export const CINDERWELL_ITEM_DESIGN_TARGETS = {
  labelledReferenceItemCatalogue: 170,
  labelledReferenceComponentCount: 10,
  componentCount: 10,
  completedCount: 45,
  emblemCount: 9,
  radiantCount: 4,
  artifactCount: 8,
  consumableCount: 8,
  labelledFrom:
    "docs/mechanics.md: 10 reference components and 170 item catalogue entries. Cinderwell authors original names, recipes, and effects. Completed count is the unordered pair matrix of the nine non-loom components.",
} as const;

export const CINDERWELL_ITEM_PACK_ID = "cinderwell-items" as const;
export const CINDERWELL_ITEM_PACK_VERSION = "0.1.0-items" as const;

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
