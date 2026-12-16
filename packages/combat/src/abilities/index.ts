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
export { canCast, grantMana, spendManaForCast } from "./mana.js";
export { summonUnit } from "./summon.js";
export const ABILITIES_STATUS = "mana_cast_lock" as const;
