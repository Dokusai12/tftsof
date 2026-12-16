import type { CinderwellAugmentCatalogueEntry } from "./types.js";

export const CINDERWELL_UNIMPLEMENTED_AUGMENTS: readonly CinderwellAugmentCatalogueEntry[] = [
  {
    "id": "cinderwell-draft-first-ember",
    "name": "Draft First Ember",
    "tier": "prismatic",
    "category": "rules",
    "description": "Would grant first pick in the next shared draft.",
    "effectHandlerId": "cinderwell.augment.draft_first_ember",
    "changesMatchRules": true,
    "implementation": "unimplemented",
    "effects": [],
    "unimplementedReason": "Shared-draft pick order is not implemented in the match engine, so this rule-changing augment has no content handler yet."
  },
  {
    "id": "cinderwell-carousel-extra-claim",
    "name": "Carousel Extra Claim",
    "tier": "prismatic",
    "category": "rules",
    "description": "Would grant an extra shared-draft pick.",
    "effectHandlerId": "cinderwell.augment.carousel_extra_claim",
    "changesMatchRules": true,
    "implementation": "unimplemented",
    "effects": [],
    "unimplementedReason": "Carousel and shared-draft extra picks are not implemented, so this augment is explicitly unimplemented."
  },
  {
    "id": "cinderwell-unlock-rate-ember",
    "name": "Unlock Rate Ember",
    "tier": "gold",
    "category": "rules",
    "description": "Would restore unlockable shop appearance rates immediately.",
    "effectHandlerId": "cinderwell.augment.unlock_rate_ember",
    "changesMatchRules": true,
    "implementation": "unimplemented",
    "effects": [],
    "unimplementedReason": "Unlock appearance-rate rules are not in the current content or match packages."
  },
  {
    "id": "cinderwell-trait-quest-kindling",
    "name": "Trait Quest Kindling",
    "tier": "prismatic",
    "category": "rules",
    "description": "Would begin an original Cinderwell prismatic trait quest.",
    "effectHandlerId": "cinderwell.augment.trait_quest_kindling",
    "changesMatchRules": true,
    "implementation": "unimplemented",
    "effects": [],
    "unimplementedReason": "Cinderwell prismatic trait quests are not authored in this pack, and no generic quest is substituted."
  },
  {
    "id": "cinderwell-opening-hearth-rewrite",
    "name": "Opening Hearth Rewrite",
    "tier": "prismatic",
    "category": "rules",
    "description": "Would replace the opening encounter with a kiln-market encounter.",
    "effectHandlerId": "cinderwell.augment.opening_hearth_rewrite",
    "changesMatchRules": true,
    "implementation": "unimplemented",
    "effects": [],
    "unimplementedReason": "Opening-encounter choice content is outside this augment catalogue task."
  },
  {
    "id": "cinderwell-ghost-army-echo",
    "name": "Ghost Army Echo",
    "tier": "gold",
    "category": "rules",
    "description": "Would change ghost-army pairing when a lobby has an odd living count.",
    "effectHandlerId": "cinderwell.augment.ghost_army_echo",
    "changesMatchRules": true,
    "implementation": "unimplemented",
    "effects": [],
    "unimplementedReason": "Ghost-army matchmaking is not implemented in the match engine."
  },
  {
    "id": "cinderwell-scouting-veil",
    "name": "Scouting Veil",
    "tier": "gold",
    "category": "rules",
    "description": "Would hide your board from opponent inspection for one round.",
    "effectHandlerId": "cinderwell.augment.scouting_veil",
    "changesMatchRules": true,
    "implementation": "unimplemented",
    "effects": [],
    "unimplementedReason": "Hidden-information scouting rules are not implemented."
  },
  {
    "id": "cinderwell-pyre-orb-rewrite",
    "name": "Pyre Orb Rewrite",
    "tier": "gold",
    "category": "rules",
    "description": "Would replace the next PvE loot table with a kiln-orb table.",
    "effectHandlerId": "cinderwell.augment.pyre_orb_rewrite",
    "changesMatchRules": true,
    "implementation": "unimplemented",
    "effects": [],
    "unimplementedReason": "PvE loot-orb tables are not loaded as augment-driven content yet."
  },
  {
    "id": "cinderwell-encounter-cadence",
    "name": "Encounter Cadence",
    "tier": "prismatic",
    "category": "rules",
    "description": "Would convert the next PvE round into a bonus-loot encounter.",
    "effectHandlerId": "cinderwell.augment.encounter_cadence",
    "changesMatchRules": true,
    "implementation": "unimplemented",
    "effects": [],
    "unimplementedReason": "Encounter replacement requires encounter content and match hooks that this task does not own."
  },
  {
    "id": "cinderwell-elimination-pool-skip",
    "name": "Elimination Pool Skip",
    "tier": "gold",
    "category": "rules",
    "description": "Would delay returning eliminated champions to the shared pool by one round.",
    "effectHandlerId": "cinderwell.augment.elimination_pool_skip",
    "changesMatchRules": true,
    "implementation": "unimplemented",
    "effects": [],
    "unimplementedReason": "Elimination pool-return timing is owned by the match and economy packages."
  },
  {
    "id": "cinderwell-odd-player-pairing",
    "name": "Odd Player Pairing",
    "tier": "silver",
    "category": "rules",
    "description": "Would choose which living player faces a ghost when the lobby count is odd.",
    "effectHandlerId": "cinderwell.augment.odd_player_pairing",
    "changesMatchRules": true,
    "implementation": "unimplemented",
    "effects": [],
    "unimplementedReason": "Odd-player pairing is not implemented."
  },
  {
    "id": "cinderwell-stage-overflow-continue",
    "name": "Stage Overflow Continue",
    "tier": "prismatic",
    "category": "rules",
    "description": "Would define how a match continues after stage 8.",
    "effectHandlerId": "cinderwell.augment.stage_overflow_continue",
    "changesMatchRules": true,
    "implementation": "unimplemented",
    "effects": [],
    "unimplementedReason": "Post-stage-8 continuation is an unresolved reference discrepancy and is not invented here."
  }
];
