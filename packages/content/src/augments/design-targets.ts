/**
 * Catalogue breadth target for original Cinderwell augments.
 *
 * 346 is the researched Data Dragon augment catalogue size from
 * docs/mechanics.md. It is labelled as a catalogue count, not as an
 * official "new augment" total. Names, effects, and tiers here are
 * original Cinderwell content. Data Dragon does not publish tiers.
 */
export const CINDERWELL_AUGMENT_DESIGN_TARGETS = {
  catalogueCount: 346,
  labelledFrom:
    "docs/mechanics.md content-count targets: 346 augment catalogue entries (DD 16.24.1 tft-augments.json). Labelled as catalogue, not as an official new-augment total.",
  validTiers: ["silver", "gold", "prismatic"] as const,
  validCategories: ["economy", "combat", "items", "levels", "shops", "rules"] as const,
} as const;

export const CINDERWELL_AUGMENT_PACK_ID = "cinderwell-augments" as const;
export const CINDERWELL_AUGMENT_PACK_VERSION = "0.1.0-augments" as const;
