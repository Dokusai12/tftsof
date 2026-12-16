import type { ChampionDefinition, ContentPack, TraitDefinition } from "@cinderwell/content";
import {
  championIdSchema,
  contentPackIdSchema,
  traitIdSchema,
  versionStringSchema,
  type ChampionCombatStats,
  type ChampionId,
} from "@cinderwell/protocol";

/**
 * Internal Wave 1 slice fixture.
 *
 * This is original placeholder content used only to exercise shop, pool, and
 * combat integration. It is not the Cinderwell release content pack, and the
 * combat numbers below are labelled slice fixtures rather than sourced balance.
 */

export const INTERNAL_SLICE_PACK_ID = "cinderwell-internal-slice-fixture" as const;

export const INTERNAL_SLICE_DISCLAIMER =
  "Internal Wave 1 slice fixture only. Not the Cinderwell release content pack and not official Set 19 content.";

const TRAIT_ID = traitIdSchema.parse("cinderwell-emberkin");

export const INTERNAL_SLICE_TRAIT: TraitDefinition = {
  id: TRAIT_ID,
  name: "Emberkin",
  breakpoints: [2, 4],
};

function champion(
  id: string,
  name: string,
  cost: number,
): ChampionDefinition {
  return {
    id: championIdSchema.parse(id),
    name,
    cost,
    traitIds: [TRAIT_ID],
    abilityHandlerId: "cinderwell.slice.basic",
    unlockable: false,
  };
}

export const INTERNAL_SLICE_CHAMPIONS: readonly ChampionDefinition[] = [
  champion("cinderwell-ashling", "Ashling", 1),
  champion("cinderwell-wick-scout", "Wick Scout", 1),
  champion("cinderwell-kiln-guard", "Kiln Guard", 1),
  champion("cinderwell-cinder-adept", "Cinder Adept", 1),
  champion("cinderwell-forge-warden", "Forge Warden", 2),
  champion("cinderwell-vault-keeper", "Vault Keeper", 3),
  champion("cinderwell-hearth-legend", "Hearth Legend", 4),
  champion("cinderwell-prism-titan", "Prism Titan", 5),
];

/** 1-star fixture stats. Not sourced champion balance. */
export const INTERNAL_SLICE_BASE_STATS: Readonly<Record<string, ChampionCombatStats>> = {
  "cinderwell-ashling": {
    maxHealth: 520,
    attackDamage: 48,
    armor: 18,
    attackRange: 1,
    attackIntervalTicks: 20,
    moveIntervalTicks: 8,
  },
  "cinderwell-wick-scout": {
    maxHealth: 480,
    attackDamage: 55,
    armor: 15,
    attackRange: 1,
    attackIntervalTicks: 18,
    moveIntervalTicks: 7,
  },
  "cinderwell-kiln-guard": {
    maxHealth: 640,
    attackDamage: 42,
    armor: 28,
    attackRange: 1,
    attackIntervalTicks: 22,
    moveIntervalTicks: 9,
  },
  "cinderwell-cinder-adept": {
    maxHealth: 500,
    attackDamage: 60,
    armor: 16,
    attackRange: 2,
    attackIntervalTicks: 20,
    moveIntervalTicks: 8,
  },
  "cinderwell-forge-warden": {
    maxHealth: 700,
    attackDamage: 58,
    armor: 30,
    attackRange: 1,
    attackIntervalTicks: 20,
    moveIntervalTicks: 8,
  },
  "cinderwell-vault-keeper": {
    maxHealth: 760,
    attackDamage: 64,
    armor: 32,
    attackRange: 1,
    attackIntervalTicks: 20,
    moveIntervalTicks: 8,
  },
  "cinderwell-hearth-legend": {
    maxHealth: 840,
    attackDamage: 72,
    armor: 34,
    attackRange: 1,
    attackIntervalTicks: 18,
    moveIntervalTicks: 8,
  },
  "cinderwell-prism-titan": {
    maxHealth: 960,
    attackDamage: 80,
    armor: 36,
    attackRange: 1,
    attackIntervalTicks: 18,
    moveIntervalTicks: 8,
  },
};

export const INTERNAL_SLICE_PVE_DUMMY = {
  championId: championIdSchema.parse("cinderwell-cinder-mite"),
  stats: {
    maxHealth: 280,
    attackDamage: 24,
    armor: 8,
    attackRange: 1,
    attackIntervalTicks: 22,
    moveIntervalTicks: 10,
  } satisfies ChampionCombatStats,
} as const;

export const INTERNAL_SLICE_PACK: ContentPack = {
  packId: contentPackIdSchema.parse(INTERNAL_SLICE_PACK_ID),
  packVersion: versionStringSchema.parse("0.0.0-internal-slice"),
  displayName: "Cinderwell internal slice fixture",
  status: "in_development",
  provenance: INTERNAL_SLICE_DISCLAIMER,
  ruleset: {
    rulesetVersion: versionStringSchema.parse("0.0.0-unfrozen"),
    shopOfferCount: 5,
    benchSlotCount: 9,
    boardColumns: 7,
    deploymentRowsPerPlayer: 4,
    shopOddsByLevel: [],
    notes: INTERNAL_SLICE_DISCLAIMER,
  },
  champions: INTERNAL_SLICE_CHAMPIONS,
  traits: [INTERNAL_SLICE_TRAIT],
  items: [],
  augments: [],
  encounters: [],
  balance: {
    notes: INTERNAL_SLICE_DISCLAIMER,
  },
};

export function lookupInternalSliceStats(championId: ChampionId): ChampionCombatStats | undefined {
  return INTERNAL_SLICE_BASE_STATS[championId];
}
