export { augmentDefinitionSchema, type AugmentDefinition } from "../schemas/definitions.js";
export { CINDERWELL_AUGMENT_CATALOGUE, augmentCatalogueById } from "./catalogue.js";
export {
  CINDERWELL_AUGMENT_DESIGN_TARGETS,
  CINDERWELL_AUGMENT_PACK_ID,
  CINDERWELL_AUGMENT_PACK_VERSION,
} from "./design-targets.js";
export { FORBIDDEN_REFERENCE_AUGMENT_NAMES } from "./forbidden-names.js";
export {
  CINDERWELL_AUGMENT_DEFINITIONS,
  CINDERWELL_AUGMENT_PACK,
  augmentPackJson,
  toAugmentDefinition,
} from "./pack.js";
export {
  CINDERWELL_AUGMENT_HANDLERS,
  applyAugment,
  augmentHandlerCoverage,
  hasAugmentHandler,
  listImplementedAugmentHandlerIds,
} from "./registry.js";
export { DEFAULT_AUGMENT_PLAYER_VIEW, applyAugmentSpecs, conditionHolds } from "./runtime.js";
export {
  AUGMENT_CATEGORIES,
  AUGMENT_IMPLEMENTATIONS,
  AUGMENT_TIERS,
  ITEM_KINDS,
  TEAM_STATS,
  TEAM_TARGETS,
  type AugmentCategory,
  type AugmentCondition,
  type AugmentEffectSpec,
  type AugmentHandler,
  type AugmentImplementation,
  type AugmentPlayerView,
  type AugmentResolution,
  type AugmentTier,
  type CinderwellAugmentCatalogueEntry,
  type ItemKind,
  type ResolvedAugmentEffect,
  type TeamStat,
  type TeamTarget,
} from "./types.js";
export { validateCinderwellAugments, type AugmentValidationResult } from "./validate-augments.js";
