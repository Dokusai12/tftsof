export {
  combatUnitSnapshotSchema,
  combatBoardSnapshotSchema,
  combatModifierSchema,
  combatInputSchema,
  combatStatisticsSchema,
  combatResultSchema,
  CombatNotImplementedError,
  type CombatUnitSnapshot,
  type CombatBoardSnapshot,
  type CombatModifier,
  type CombatInput,
  type CombatStatistics,
  type CombatResult,
} from "./simulation/contracts.js";
export {
  championCombatStatsSchema,
  type ChampionCombatStats,
} from "@cinderwell/protocol";

export { simulateCombat, CombatSimulationError } from "./simulation/simulate.js";
export { CombatSetupError } from "./simulation/setup.js";
export {
  combatSimulationConfigSchema,
  combatUnitStatOverridesSchema,
  type CombatSimulationConfig,
  type CombatUnitStatOverrides,
} from "./simulation/profiles.js";
export {
  BOARD_COLUMNS,
  COMBAT_BOARD_ROWS,
  COMBAT_TICK_CAP,
  DEFAULT_ABILITY_HANDLER_ID,
  DEFAULT_ABILITY_STATS,
  DEFAULT_UNIT_STATS,
  DEPLOYMENT_ROWS_PER_PLAYER,
  NONE_ABILITY_HANDLER_ID,
  PLAYER_DAMAGE_PLACEHOLDER,
  TARGETING_POLICY,
  TICK_DURATION_MS,
} from "./simulation/constants.js";
export { mitigateMagicDamage } from "./damage/magic.js";
export { mitigatePhysicalDamage } from "./damage/physical.js";
export { mitigateTrueDamage } from "./damage/true-damage.js";
export { dealDamage } from "./damage/deal-damage.js";
export { chainDamage } from "./damage/chain.js";
export { executeUnit } from "./damage/execute.js";
export { resurrectUnit } from "./effects/resurrect.js";
export { rollCriticalStrike } from "./damage/crit.js";
export { heal } from "./effects/heal.js";
export { applyShield } from "./effects/shield.js";
export { applyStatus } from "./effects/status.js";
export { applyDot } from "./effects/dot.js";
export { findTargets } from "./targeting/find-targets.js";
export { createProjectile } from "./projectiles/create-projectile.js";
export { summonUnit } from "./abilities/summon.js";
export { dashToward, knockbackFrom, teleportTo } from "./movement/forced.js";
export {
  defaultCombatBounds,
  hexDistance,
  isInBounds,
} from "./movement/hex-grid.js";
export type { CombatEvent } from "./simulation/events.js";
export type { VerificationStatus } from "./simulation/rule-labels.js";
export {
  abilityDefinitionSchema,
  type AbilityDefinition,
} from "./abilities/definitions.js";
export { CombatAbilityError } from "./abilities/cast.js";
export {
  COMBAT_APPLICABLE_CONTENT_EFFECTS,
  isCombatApplicableContentEffect,
  type ContentAbilityCastInput,
  type ContentAbilityEffect,
  type ContentAbilityHandler,
  type ContentAbilityResolution,
  type ContentAbilityUnitView,
} from "./abilities/content-handlers.js";

export const COMBAT_PACKAGE_STATUS = "in_development" as const;
