export { itemDefinitionSchema, type ItemDefinition } from "../schemas/definitions.js";
export { CINDERWELL_ITEM_CATALOGUE, itemCatalogueById } from "./catalogue.js";
export { CINDERWELL_COMPONENTS } from "./components.js";
export { CINDERWELL_COMPLETED_ITEMS } from "./completed.js";
export { CINDERWELL_CONSUMABLES } from "./consumables.js";
export {
  CINDERWELL_COMPONENT_IDS,
  CINDERWELL_ITEM_DESIGN_TARGETS,
  CINDERWELL_ITEM_PACK_ID,
  CINDERWELL_ITEM_PACK_VERSION,
  CINDERWELL_REQUIRED_ORIGIN_EMBLEM_TRAITS,
} from "./design-targets.js";
export { CINDERWELL_EMBLEMS } from "./emblems.js";
export { CINDERWELL_ITEM_PACK, itemPackJson, toItemDefinition } from "./pack.js";
export { CINDERWELL_ITEM_RECIPES, craftedItem, recipeKey, resolveItemRecipe } from "./recipes.js";
export {
  CINDERWELL_ITEM_HANDLERS,
  applyItemEffect,
  hasItemHandler,
  itemHandlerCoverage,
  listImplementedItemHandlerIds,
} from "./registry.js";
export {
  CINDERWELL_EXTRA_ARTIFACTS,
  CINDERWELL_EXTRA_CONSUMABLES,
  CINDERWELL_EXTRA_RADIANTS,
} from "./expansion.js";
export { CINDERWELL_ARTIFACTS, CINDERWELL_RADIANTS } from "./specials.js";
export type {
  ItemCatalogueEntry,
  ItemEffect,
  ItemEffectInput,
  ItemHandler,
  ItemResolution,
  ItemRole,
  ItemStat,
  ItemTrigger,
  ItemUnitView,
} from "./types.js";
export { ITEM_ROLES, ITEM_STATS, ITEM_TRIGGERS } from "./types.js";
export { validateCinderwellItems, type ItemValidationResult } from "./validate-items.js";
