/**
 * Catalogue breadth targets for the original Cinderwell roster.
 *
 * These counts are labelled design targets taken from researched reference
 * catalogue sizes. They are not champion stats, and they are not copied
 * reference content.
 *
 * Source: Project store docs/mechanics.md, content-count targets, verified
 * against DD 16.24.1 champion and trait catalogue sizes.
 */
export const CINDERWELL_ROSTER_DESIGN_TARGETS = {
  championCount: 94,
  championsByCost: {
    1: 15,
    2: 18,
    3: 16,
    4: 22,
    5: 19,
    7: 4,
  },
  unlockableChampionCount: 32,
  alwaysAvailableChampionCount: 62,
  validCosts: [1, 2, 3, 4, 5, 7] as const,
  labelledFrom:
    "docs/mechanics.md content-count targets: 94 champions; 1-cost 15, 2-cost 18, 3-cost 16, 4-cost 22, 5-cost 19, 7-cost 4; 32 unlockable; 62 always-available.",
} as const;

export const CINDERWELL_ROSTER_PACK_ID = "cinderwell-roster" as const;
export const CINDERWELL_ROSTER_PACK_VERSION = "0.1.0-roster" as const;
