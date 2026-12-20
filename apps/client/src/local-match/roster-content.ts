import {
  CINDERWELL_ROSTER_CATALOGUE,
  CINDERWELL_ROSTER_PACK,
  CINDERWELL_ROSTER_PACK_ID,
  validateCinderwellRoster,
  validateContentPack,
  type ContentPack,
} from "@cinderwell/content";
import {
  INTERNAL_SLICE_BASE_STATS,
  INTERNAL_SLICE_CHAMPIONS,
  INTERNAL_SLICE_PACK,
  INTERNAL_SLICE_PACK_ID,
  INTERNAL_SLICE_PVE_DUMMY,
  championAbilityCoverage,
} from "@cinderwell/engine";
import type { ChampionCombatStats } from "@cinderwell/protocol";

export interface LocalMatchContent {
  readonly packId: string;
  readonly pack: ContentPack;
  readonly combatStatsByChampionId: Readonly<Record<string, ChampionCombatStats>>;
  readonly usedRosterPack: boolean;
  readonly fallbackReason: string | null;
  readonly championNames: Readonly<Record<string, string>>;
  readonly championMaxHealth: Readonly<Record<string, number>>;
  readonly abilityCoverageNote: string;
}

const COST_STATS: Readonly<Record<number, ChampionCombatStats>> = {
  1: {
    maxHealth: 520,
    attackDamage: 48,
    armor: 18,
    attackRange: 1,
    attackIntervalTicks: 20,
    moveIntervalTicks: 8,
  },
  2: {
    maxHealth: 640,
    attackDamage: 56,
    armor: 24,
    attackRange: 1,
    attackIntervalTicks: 20,
    moveIntervalTicks: 8,
  },
  3: {
    maxHealth: 740,
    attackDamage: 64,
    armor: 28,
    attackRange: 1,
    attackIntervalTicks: 20,
    moveIntervalTicks: 8,
  },
  4: {
    maxHealth: 840,
    attackDamage: 72,
    armor: 32,
    attackRange: 1,
    attackIntervalTicks: 18,
    moveIntervalTicks: 8,
  },
  5: {
    maxHealth: 940,
    attackDamage: 80,
    armor: 36,
    attackRange: 1,
    attackIntervalTicks: 18,
    moveIntervalTicks: 8,
  },
  7: {
    maxHealth: 1100,
    attackDamage: 92,
    armor: 40,
    attackRange: 1,
    attackIntervalTicks: 16,
    moveIntervalTicks: 8,
  },
};

function labelledRosterStats(): Record<string, ChampionCombatStats> {
  const stats: Record<string, ChampionCombatStats> = {
    [INTERNAL_SLICE_PVE_DUMMY.championId]: INTERNAL_SLICE_PVE_DUMMY.stats,
  };
  for (const champion of CINDERWELL_ROSTER_CATALOGUE) {
    const base = COST_STATS[champion.cost] ?? COST_STATS[1];
    if (base === undefined) {
      continue;
    }
    const ranged = champion.traitIds.includes("cinderwell-longshot");
    stats[champion.id] = {
      ...base,
      attackRange: ranged ? 4 : base.attackRange,
    };
  }
  return stats;
}

function coverageNote(): string {
  const coverage = championAbilityCoverage(CINDERWELL_ROSTER_PACK.champions);
  const called = coverage.filter((entry) => entry.calledByCombat).length;
  const skipped = coverage.length - called;
  return `${called} roster handlers are called by combat. ${skipped} roster handlers are not called because combat cannot apply every effect they emit.`;
}

function internalFallback(reason: string): LocalMatchContent {
  const championNames: Record<string, string> = {
    [INTERNAL_SLICE_PVE_DUMMY.championId]: "Cinder Mite",
  };
  const championMaxHealth: Record<string, number> = {
    [INTERNAL_SLICE_PVE_DUMMY.championId]: INTERNAL_SLICE_PVE_DUMMY.stats.maxHealth,
  };
  for (const champion of INTERNAL_SLICE_CHAMPIONS) {
    championNames[champion.id] = champion.name;
    championMaxHealth[champion.id] = INTERNAL_SLICE_BASE_STATS[champion.id]?.maxHealth ?? 500;
  }
  return {
    packId: INTERNAL_SLICE_PACK_ID,
    pack: INTERNAL_SLICE_PACK,
    combatStatsByChampionId: {
      ...INTERNAL_SLICE_BASE_STATS,
      [INTERNAL_SLICE_PVE_DUMMY.championId]: INTERNAL_SLICE_PVE_DUMMY.stats,
    },
    usedRosterPack: false,
    fallbackReason: reason,
    championNames,
    championMaxHealth,
    abilityCoverageNote:
      "The internal fixture uses the combat default strike. Original roster handlers are not loaded.",
  };
}

export function loadLocalMatchContent(): LocalMatchContent {
  try {
    const roster = validateCinderwellRoster();
    const packResult = validateContentPack(CINDERWELL_ROSTER_PACK);
    if (!roster.ok || !packResult.ok || packResult.pack === null) {
      const issue = roster.issues[0]?.message ?? packResult.issues[0]?.message ?? "validation failed";
      return internalFallback(`Roster pack failed to load: ${issue}`);
    }
    const stats = labelledRosterStats();
    const championNames: Record<string, string> = {
      [INTERNAL_SLICE_PVE_DUMMY.championId]: "Cinder Mite",
    };
    const championMaxHealth: Record<string, number> = {
      [INTERNAL_SLICE_PVE_DUMMY.championId]: INTERNAL_SLICE_PVE_DUMMY.stats.maxHealth,
    };
    for (const champion of CINDERWELL_ROSTER_CATALOGUE) {
      championNames[champion.id] = champion.name;
      championMaxHealth[champion.id] = stats[champion.id]?.maxHealth ?? 500;
    }
    return {
      packId: CINDERWELL_ROSTER_PACK_ID,
      pack: packResult.pack,
      combatStatsByChampionId: stats,
      usedRosterPack: true,
      fallbackReason: null,
      championNames,
      championMaxHealth,
      abilityCoverageNote: coverageNote(),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown roster load error";
    return internalFallback(`Roster pack failed to load: ${message}`);
  }
}
