export {
  combatUnitSnapshotSchema,
  combatBoardSnapshotSchema,
  combatModifierSchema,
  combatInputSchema,
  combatStatisticsSchema,
  combatResultSchema,
  simulateCombat,
  CombatNotImplementedError,
  type CombatUnitSnapshot,
  type CombatBoardSnapshot,
  type CombatModifier,
  type CombatInput,
  type CombatStatistics,
  type CombatResult,
} from "./simulation/contracts.js";

export const COMBAT_PACKAGE_STATUS = "stub" as const;
