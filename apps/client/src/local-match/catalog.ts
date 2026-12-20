import { loadLocalMatchContent } from "./roster-content.js";

export interface ChampionCatalogEntry {
  readonly id: string;
  readonly name: string;
  readonly maxHealth: number;
}

const loaded = loadLocalMatchContent();

export const CHAMPION_CATALOG: ReadonlyMap<string, ChampionCatalogEntry> = new Map(
  Object.keys(loaded.championNames).map((id) => [
    id,
    {
      id,
      name: loaded.championNames[id] ?? id,
      maxHealth: loaded.championMaxHealth[id] ?? 500,
    },
  ]),
);

export function championName(championId: string): string {
  return CHAMPION_CATALOG.get(championId)?.name ?? loaded.championNames[championId] ?? championId;
}

export function championMaxHealth(championId: string, starLevel: number): number {
  const base = CHAMPION_CATALOG.get(championId)?.maxHealth ?? loaded.championMaxHealth[championId] ?? 500;
  if (starLevel >= 3) {
    return Math.max(1, Math.round(base * 3.24));
  }
  if (starLevel >= 2) {
    return Math.max(1, Math.round(base * 1.8));
  }
  return base;
}
