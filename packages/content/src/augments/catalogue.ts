import { CINDERWELL_COMBAT_AUGMENTS } from "./catalogue-combat.js";
import { CINDERWELL_ECONOMY_AUGMENTS } from "./catalogue-economy.js";
import { CINDERWELL_ITEMS_AUGMENTS } from "./catalogue-items.js";
import { CINDERWELL_LEVELS_AUGMENTS } from "./catalogue-levels.js";
import { CINDERWELL_UNIMPLEMENTED_AUGMENTS } from "./catalogue-rules-unimplemented.js";
import { CINDERWELL_RULES_AUGMENTS } from "./catalogue-rules.js";
import { CINDERWELL_SHOPS_AUGMENTS } from "./catalogue-shops.js";
import type { CinderwellAugmentCatalogueEntry } from "./types.js";

export const CINDERWELL_AUGMENT_CATALOGUE: readonly CinderwellAugmentCatalogueEntry[] = [
  ...CINDERWELL_ECONOMY_AUGMENTS,
  ...CINDERWELL_COMBAT_AUGMENTS,
  ...CINDERWELL_ITEMS_AUGMENTS,
  ...CINDERWELL_LEVELS_AUGMENTS,
  ...CINDERWELL_SHOPS_AUGMENTS,
  ...CINDERWELL_RULES_AUGMENTS,
  ...CINDERWELL_UNIMPLEMENTED_AUGMENTS,
];

export function augmentCatalogueById(
  augmentId: string,
): CinderwellAugmentCatalogueEntry | undefined {
  return CINDERWELL_AUGMENT_CATALOGUE.find((entry) => entry.id === augmentId);
}
