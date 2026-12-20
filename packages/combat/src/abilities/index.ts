export {
  abilityDefinitionSchema,
  abilityEffectSchema,
  BUILTIN_ABILITY_HANDLERS,
  DEFAULT_STRIKE_ABILITY,
  targetSpecSchema,
  type AbilityDefinition,
  type AbilityEffect,
  type TargetSpec,
} from "./definitions.js";
export { CombatAbilityError, tryCastAbility, resolveAbilityDefinition } from "./cast.js";
export {
  COMBAT_APPLICABLE_CONTENT_EFFECTS,
  isCombatApplicableContentEffect,
  type ContentAbilityCastInput,
  type ContentAbilityEffect,
  type ContentAbilityHandler,
  type ContentAbilityResolution,
  type ContentAbilityUnitView,
} from "./content-handlers.js";
export { canCast, grantMana, spendManaForCast } from "./mana.js";
export { summonUnit } from "./summon.js";
export const ABILITIES_STATUS = "mana_cast_lock" as const;
