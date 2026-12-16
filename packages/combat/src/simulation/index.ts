export * from "./contracts.js";
export { simulateCombat, CombatSimulationError } from "./simulate.js";
export { CombatSetupError } from "./setup.js";
export {
  combatSimulationConfigSchema,
  combatUnitStatOverridesSchema,
  type CombatSimulationConfig,
  type CombatUnitStatOverrides,
} from "./profiles.js";
export {
  BOARD_COLUMNS,
  COMBAT_BOARD_ROWS,
  COMBAT_TICK_CAP,
  DEFAULT_ABILITY_STATS,
  DEFAULT_UNIT_STATS,
  PLAYER_DAMAGE_PLACEHOLDER,
} from "./constants.js";
