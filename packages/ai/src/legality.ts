import type { MatchPhase, PlayerCommandType } from "@cinderwell/protocol";

const SHOP_OR_BOARD_PHASES: readonly MatchPhase[] = ["planning", "shop_refresh"];

export const PHASE_LEGAL_COMMANDS: Readonly<Record<MatchPhase, readonly PlayerCommandType[]>> = {
  lobby: ["ready"],
  setup: [],
  opening_encounter: ["choose_encounter_option"],
  initial_pve: [],
  planning: [
    "ready",
    "buy_unit",
    "sell_unit",
    "move_unit",
    "swap_units",
    "refresh_shop",
    "set_shop_lock",
    "buy_experience",
    "equip_item",
    "unequip_item",
  ],
  shop_refresh: [
    "buy_unit",
    "sell_unit",
    "move_unit",
    "swap_units",
    "refresh_shop",
    "set_shop_lock",
    "buy_experience",
    "equip_item",
    "unequip_item",
  ],
  augment_selection: ["select_augment"],
  shared_draft: ["draft_pick"],
  pvp_matchmaking: [],
  combat: [],
  combat_resolution: [],
  loot: [],
  income: [],
  experience: [],
  elimination: [],
  stage_transition: [],
  final_results: [],
};

export function isCommandLegalInPhase(phase: MatchPhase, commandType: PlayerCommandType): boolean {
  return PHASE_LEGAL_COMMANDS[phase].includes(commandType);
}

export function isPlanningActionPhase(phase: MatchPhase): boolean {
  return SHOP_OR_BOARD_PHASES.includes(phase);
}
