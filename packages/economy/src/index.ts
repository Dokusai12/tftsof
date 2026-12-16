import type { PlayerState, SharedPoolState } from "@cinderwell/protocol";

export {
  CINDERWELL_ECONOMY_TABLES,
  ECONOMY_TABLES_VERSION,
  SHOP_ODDS_COSTS,
  copiesForChampionCost,
  oddsColumnForChampionCost,
  type EconomyTables,
  type ShopOddsCost,
  type ShopOddsPercents,
} from "./tables/index.js";
export {
  VERIFICATION_STATUSES,
  labelled,
  type LabelledValue,
  type VerificationStatus,
} from "./tables/verification.js";
export { createSeededRng, type SeededRng } from "./random/index.js";
export {
  computeBuyCost,
  computeInterest,
  computeRoundIncome,
  computeSellValue,
  computeStreakGold,
  computeWinGold,
  copiesForStarLevel,
  grantGold,
  lookupPassiveIncome,
  parseStageRound,
  spendGold,
  type IncomeBreakdown,
  type InterestModifiers,
} from "./gold/index.js";
export {
  applyExperience,
  buyExperience,
  experienceRequiredToReach,
  grantPassiveExperience,
} from "./experience/index.js";
export {
  auditPoolConservation,
  createSharedPool,
  ownedCopiesFromPlayer,
  ownedCopiesFromUnits,
  remainingCopies,
  reservedCopiesFromShop,
  returnPlayerUnitsToPool,
  returnPoolCopies,
  returnShopReservations,
  takePoolCopies,
  type PoolConservationReport,
} from "./pools/index.js";
export {
  combineStarUpgrades,
  countChampionCopies,
  findOwnedUnit,
  type CombineResult,
} from "./upgrades/index.js";
export {
  assertNormalizedOdds,
  buyShopOffer,
  createEmptyShop,
  grantFreeRerolls,
  lookupShopOddsPercents,
  normalizeShopOdds,
  refreshShop,
  releaseEliminatedPlayer,
  rerollShop,
  rollShop,
  rollShopCost,
  sellOwnedUnit,
  setShopLock,
  type NormalizedOdds,
  type SellMutation,
  type ShopMutation,
  type ShopRollRequest,
} from "./shop/index.js";
export { economyFail, economyOk, type EconomyFailure, type EconomyResult, type EconomySuccess } from "./result.js";

export const ECONOMY_PACKAGE_STATUS = "implemented" as const;

export type { PlayerState, SharedPoolState };
