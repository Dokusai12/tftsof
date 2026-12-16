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
  DEFAULT_UNIT_STATS,
  DEPLOYMENT_ROWS_PER_PLAYER,
  PLAYER_DAMAGE_PLACEHOLDER,
  TARGETING_POLICY,
  TICK_DURATION_MS,
} from "./simulation/constants.js";
export { mitigatePhysicalDamage } from "./damage/physical.js";
export {
  defaultCombatBounds,
  hexDistance,
  isInBounds,
} from "./movement/hex-grid.js";
export type { CombatEvent } from "./simulation/events.js";
export type { VerificationStatus } from "./simulation/rule-labels.js";

export const COMBAT_PACKAGE_STATUS = "in_development" as const;
