import { CINDERWELL_COMPLETED_ITEMS } from "./completed.js";
import { CINDERWELL_COMPONENTS } from "./components.js";
import { CINDERWELL_CONSUMABLES } from "./consumables.js";
import { CINDERWELL_EMBLEMS } from "./emblems.js";
import {
  CINDERWELL_EXTRA_ARTIFACTS,
  CINDERWELL_EXTRA_CONSUMABLES,
  CINDERWELL_EXTRA_RADIANTS,
} from "./expansion.js";
import { CINDERWELL_ARTIFACTS, CINDERWELL_RADIANTS } from "./specials.js";
import type { ItemCatalogueEntry } from "./types.js";

export const CINDERWELL_ITEM_CATALOGUE: readonly ItemCatalogueEntry[] = [
  ...CINDERWELL_COMPONENTS,
  ...CINDERWELL_COMPLETED_ITEMS,
  ...CINDERWELL_EMBLEMS,
  ...CINDERWELL_RADIANTS,
  ...CINDERWELL_EXTRA_RADIANTS,
  ...CINDERWELL_ARTIFACTS,
  ...CINDERWELL_EXTRA_ARTIFACTS,
  ...CINDERWELL_CONSUMABLES,
  ...CINDERWELL_EXTRA_CONSUMABLES,
];

export function itemCatalogueById(): ReadonlyMap<string, ItemCatalogueEntry> {
  return new Map(CINDERWELL_ITEM_CATALOGUE.map((item) => [item.id, item]));
}
