export {
  CONTENT_PACK_STATUSES,
  ITEM_CATEGORIES,
  abilityHandlerIdSchema,
  championDefinitionSchema,
  traitDefinitionSchema,
  itemDefinitionSchema,
  augmentDefinitionSchema,
  encounterDefinitionSchema,
  shopOddsRowSchema,
  rulesetDefinitionSchema,
  balanceTablesSchema,
  type ContentPackStatus,
  type ItemCategory,
  type ChampionDefinition,
  type TraitDefinition,
  type ItemDefinition,
  type AugmentDefinition,
  type EncounterDefinition,
  type ShopOddsRow,
  type RulesetDefinition,
  type BalanceTables,
} from "./schemas/definitions.js";
export { contentPackSchema, type ContentPack } from "./schemas/pack.js";
export {
  validateContentPack,
  type ContentValidationIssue,
  type ContentValidationResult,
} from "./validation/validate-pack.js";
export {
  createMemoryContentPackLoader,
  ContentPackLoadError,
  type ContentPackLoader,
  type ContentPackSource,
} from "./packs/loader.js";

export {
  CINDERWELL_ABILITY_HANDLERS,
  castAbility,
  hasAbilityHandler,
  listImplementedAbilityHandlerIds,
  rosterHandlerCoverage,
} from "./abilities/index.js";
export {
  CINDERWELL_ROSTER_CATALOGUE,
  CINDERWELL_ROSTER_DESIGN_TARGETS,
  CINDERWELL_ROSTER_PACK,
  CINDERWELL_ROSTER_PACK_ID,
  CINDERWELL_ROSTER_PACK_VERSION,
  CINDERWELL_TRAITS,
  rosterPackJson,
  validateCinderwellRoster,
  type AbilityCastInput,
  type AbilityEffect,
  type AbilityHandler,
  type AbilityResolution,
  type AbilityUnitView,
  type RosterChampionCatalogueEntry,
  type RosterValidationResult,
} from "./roster/index.js";

export const DEFAULT_STUB_PACK_ID = "cinderwell-core-stub" as const;
export const DEFAULT_ROSTER_PACK_ID = "cinderwell-roster" as const;
export const CONTENT_SCHEMA_VERSION = "0.0.0-wave0" as const;
