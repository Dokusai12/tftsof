import { z } from "zod";

export const MATCH_PHASES = [
  "lobby",
  "setup",
  "opening_encounter",
  "initial_pve",
  "planning",
  "shop_refresh",
  "augment_selection",
  "shared_draft",
  "pvp_matchmaking",
  "combat",
  "combat_resolution",
  "loot",
  "income",
  "experience",
  "elimination",
  "stage_transition",
  "final_results",
] as const;

export type MatchPhase = (typeof MATCH_PHASES)[number];

export const matchPhaseSchema = z.enum(MATCH_PHASES);

export const PLAYER_CONTROLLER_KINDS = ["human", "ai", "ghost"] as const;
export type PlayerControllerKind = (typeof PLAYER_CONTROLLER_KINDS)[number];
export const playerControllerKindSchema = z.enum(PLAYER_CONTROLLER_KINDS);
