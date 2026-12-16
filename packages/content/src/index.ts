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

export const DEFAULT_STUB_PACK_ID = "cinderwell-core-stub" as const;
export const CONTENT_SCHEMA_VERSION = "0.0.0-wave0" as const;
