export {
  buildCombatInput,
  parseCombatResult,
  pveOpponentId,
  snapshotBoard,
  snapshotUnit,
  type CombatResolver,
  type CombatStatsLookup,
  type PendingCombat,
  type SubmittedCombat,
} from "./handoff.js";
export { fightStatsForStarLevel } from "./stats.js";
export {
  buildMatchCombatConfig,
  championAbilityCoverage,
  contentHandlerCallableByCombat,
  type ChampionAbilityCoverage,
} from "./ability-config.js";
export {
  PLAYER_DAMAGE_VERIFICATION,
  STAGE_BASE_PLAYER_DAMAGE,
  matchPlayerDamage,
  playerDamageFromCombatResult,
  stageBasePlayerDamage,
} from "./player-damage.js";
