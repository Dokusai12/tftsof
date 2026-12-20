import type { SharedDraftRules } from "./types.js";

/**
 * Original shared-draft rules for Cinderwell carousel rounds.
 * Offer count 9 is an assumption for an eight-player lobby.
 * Lowest-health-first pair release is unverified community description.
 * Stage cost mixes avoid uniform-cost drafts; those numbers are assumptions.
 */
export const CINDERWELL_DRAFT_RULES: SharedDraftRules = {
  offerCount: 9,
  pairSize: 2,
  pickOrder: "lowest_health_then_player_id",
  offerCountStatus: "assumption",
  pickOrderStatus: "unverified",
  stageCosts: [
    { minStage: 2, maxStage: 2, costs: [1, 2, 3], numbersStatus: "assumption" },
    { minStage: 3, maxStage: 3, costs: [2, 3, 4], numbersStatus: "assumption" },
    { minStage: 4, maxStage: 4, costs: [3, 4, 5], numbersStatus: "assumption" },
    { minStage: 5, maxStage: null, costs: [3, 4, 5], numbersStatus: "assumption" },
  ],
};
