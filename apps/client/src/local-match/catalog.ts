import {
  INTERNAL_SLICE_BASE_STATS,
  INTERNAL_SLICE_CHAMPIONS,
  INTERNAL_SLICE_PVE_DUMMY,
} from "@cinderwell/engine";

export interface ChampionCatalogEntry {
  readonly id: string;
  readonly name: string;
  readonly cost: number;
  readonly maxHealth: number;
}

const entries: ChampionCatalogEntry[] = INTERNAL_SLICE_CHAMPIONS.map((champion) => ({
  id: champion.id,
  name: champion.name,
  cost: champion.cost,
  maxHealth: INTERNAL_SLICE_BASE_STATS[champion.id]?.maxHealth ?? 500,
}));

entries.push({
  id: INTERNAL_SLICE_PVE_DUMMY.championId,
  name: "Cinder Mite",
  cost: 1,
  maxHealth: INTERNAL_SLICE_PVE_DUMMY.stats.maxHealth,
});

export const CHAMPION_CATALOG: ReadonlyMap<string, ChampionCatalogEntry> = new Map(
  entries.map((entry) => [entry.id, entry]),
);

export function championName(championId: string): string {
  return CHAMPION_CATALOG.get(championId)?.name ?? championId;
}

export function championMaxHealth(championId: string, starLevel: number): number {
  const base = CHAMPION_CATALOG.get(championId)?.maxHealth ?? 500;
  if (starLevel >= 3) {
    return Math.max(1, Math.round(base * 3.24));
  }
  if (starLevel >= 2) {
    return Math.max(1, Math.round(base * 1.8));
  }
  return base;
}
