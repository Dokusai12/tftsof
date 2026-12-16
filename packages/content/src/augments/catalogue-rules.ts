import type { CinderwellAugmentCatalogueEntry } from "./types.js";

export const CINDERWELL_RULES_AUGMENTS: readonly CinderwellAugmentCatalogueEntry[] = [
  {
    "id": "cinderwell-extra-bench-slot",
    "name": "Extra Bench Slot",
    "tier": "gold",
    "category": "rules",
    "description": "Gain 1 extra bench slot.",
    "effectHandlerId": "cinderwell.augment.extra_bench_slot",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "extra_bench_slot",
        "amount": 1
      }
    ]
  },
  {
    "id": "cinderwell-two-extra-bench-slots",
    "name": "Two Extra Bench Slots",
    "tier": "prismatic",
    "category": "rules",
    "description": "Gain 2 extra bench slots.",
    "effectHandlerId": "cinderwell.augment.two_extra_bench_slots",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "extra_bench_slot",
        "amount": 2
      }
    ]
  },
  {
    "id": "cinderwell-augment-reroll-plus",
    "name": "Augment Reroll Plus",
    "tier": "silver",
    "category": "rules",
    "description": "Gain 1 extra augment reroll on future augment rounds.",
    "effectHandlerId": "cinderwell.augment.augment_reroll_plus",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "augment_reroll",
        "amount": 1
      }
    ]
  },
  {
    "id": "cinderwell-two-augment-rerolls",
    "name": "Two Augment Rerolls",
    "tier": "gold",
    "category": "rules",
    "description": "Gain 2 extra augment rerolls on future augment rounds.",
    "effectHandlerId": "cinderwell.augment.two_augment_rerolls",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "augment_reroll",
        "amount": 2
      }
    ]
  },
  {
    "id": "cinderwell-smaller-player-hits",
    "name": "Smaller Player Hits",
    "tier": "gold",
    "category": "rules",
    "description": "You take 1 less player damage from lost combats, to a minimum of 1.",
    "effectHandlerId": "cinderwell.augment.smaller_player_hits",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "player_damage_delta",
        "amount": -1
      }
    ]
  },
  {
    "id": "cinderwell-harder-player-hits",
    "name": "Harder Player Hits",
    "tier": "gold",
    "category": "rules",
    "description": "Enemy players take 1 extra damage when you win combat.",
    "effectHandlerId": "cinderwell.augment.harder_player_hits",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "player_damage_delta",
        "amount": 1
      }
    ]
  },
  {
    "id": "cinderwell-planning-ember",
    "name": "Planning Ember",
    "tier": "silver",
    "category": "rules",
    "description": "Planning time is increased by a labelled 5 seconds. This duration is not a researched reference timer.",
    "effectHandlerId": "cinderwell.augment.planning_ember",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.planning_ember",
        "value": 5
      }
    ]
  },
  {
    "id": "cinderwell-combat-ember",
    "name": "Combat Ember",
    "tier": "gold",
    "category": "rules",
    "description": "Combat lasts a labelled 5 seconds longer before timeout. This duration is not a researched reference timer.",
    "effectHandlerId": "cinderwell.augment.combat_ember",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.combat_ember",
        "value": 5
      }
    ]
  },
  {
    "id": "cinderwell-no-loss-gold-cap",
    "name": "No Loss Gold Cap",
    "tier": "gold",
    "category": "rules",
    "description": "Loss streak gold is no longer capped by the usual streak table maximum.",
    "effectHandlerId": "cinderwell.augment.no_loss_gold_cap",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.no_loss_gold_cap",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-streak-immunity",
    "name": "Streak Immunity",
    "tier": "silver",
    "category": "rules",
    "description": "A single loss does not break a win streak of 3 or more.",
    "effectHandlerId": "cinderwell.augment.streak_immunity",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.streak_immunity",
        "value": 3
      }
    ]
  },
  {
    "id": "cinderwell-double-streak",
    "name": "Double Streak",
    "tier": "prismatic",
    "category": "rules",
    "description": "Win and loss streaks count twice for streak gold.",
    "effectHandlerId": "cinderwell.augment.double_streak",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.double_streak",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-shared-pool-peek",
    "name": "Shared Pool Peek",
    "tier": "gold",
    "category": "rules",
    "description": "You may inspect remaining shared-pool copies of champions you own.",
    "effectHandlerId": "cinderwell.augment.shared_pool_peek",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.shared_pool_peek",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-sell-during-combat",
    "name": "Sell During Combat",
    "tier": "prismatic",
    "category": "rules",
    "description": "You may sell bench champions during combat. Board champions remain locked.",
    "effectHandlerId": "cinderwell.augment.sell_during_combat",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.sell_during_combat",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-move-during-planning-combat",
    "name": "Move During Planning Combat",
    "tier": "gold",
    "category": "rules",
    "description": "You may rearrange the board during the first labelled 3 seconds of combat. This timer is not a researched reference.",
    "effectHandlerId": "cinderwell.augment.move_during_planning_combat",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.move_during_combat_start",
        "value": 3
      }
    ]
  },
  {
    "id": "cinderwell-item-during-combat",
    "name": "Item During Combat",
    "tier": "gold",
    "category": "rules",
    "description": "You may equip items during planning of combat rounds after the shop closes.",
    "effectHandlerId": "cinderwell.augment.item_during_combat",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.item_during_late_planning",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-duplicate-trait-count",
    "name": "Duplicate Trait Count",
    "tier": "prismatic",
    "category": "rules",
    "description": "The trait with the highest count is counted as one extra.",
    "effectHandlerId": "cinderwell.augment.duplicate_trait_count",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.duplicate_trait_count",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-unique-trait-count",
    "name": "Unique Trait Count",
    "tier": "gold",
    "category": "rules",
    "description": "Each unique trait on your board counts as one extra for its first breakpoint only.",
    "effectHandlerId": "cinderwell.augment.unique_trait_count",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.unique_trait_count",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-bench-trait-count",
    "name": "Bench Trait Count",
    "tier": "gold",
    "category": "rules",
    "description": "Bench champions contribute half a trait count, rounded down.",
    "effectHandlerId": "cinderwell.augment.bench_trait_count",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.bench_trait_count",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-lone-champion-rule",
    "name": "Lone Champion Rule",
    "tier": "prismatic",
    "category": "rules",
    "description": "If you field only one champion, that champion gains 80% health and 40% damage amplification.",
    "effectHandlerId": "cinderwell.augment.lone_champion_rule",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.lone_champion_rule",
        "value": 80
      }
    ]
  },
  {
    "id": "cinderwell-mirror-board",
    "name": "Mirror Board",
    "tier": "gold",
    "category": "rules",
    "description": "Your board is mirrored left-to-right at combat start.",
    "effectHandlerId": "cinderwell.augment.mirror_board",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.mirror_board",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-random-hex-nudge",
    "name": "Random Hex Nudge",
    "tier": "silver",
    "category": "rules",
    "description": "At combat start, one random ally swaps with an adjacent empty hex if one exists.",
    "effectHandlerId": "cinderwell.augment.random_hex_nudge",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.random_hex_nudge",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-pyre-no-damage",
    "name": "Pyre No Damage",
    "tier": "silver",
    "category": "rules",
    "description": "Losing a PvE round deals no player damage.",
    "effectHandlerId": "cinderwell.augment.pyre_no_damage",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.pyre_no_damage",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-first-loss-forgiven",
    "name": "First Loss Forgiven",
    "tier": "gold",
    "category": "rules",
    "description": "The first player-combat loss after taking this augment deals no player damage.",
    "effectHandlerId": "cinderwell.augment.first_loss_forgiven",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.first_loss_forgiven",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-health-floor",
    "name": "Health Floor",
    "tier": "prismatic",
    "category": "rules",
    "description": "Once per match, lethal player damage leaves you at 1 health instead.",
    "effectHandlerId": "cinderwell.augment.health_floor",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.health_floor",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-heal-after-pyre",
    "name": "Heal After Pyre",
    "tier": "silver",
    "category": "rules",
    "description": "Winning a PvE round restores 2 player health.",
    "effectHandlerId": "cinderwell.augment.heal_after_pyre",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_player_health",
        "amount": 2
      },
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.heal_after_pyre",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-heal-now",
    "name": "Heal Now",
    "tier": "gold",
    "category": "rules",
    "description": "Restore 8 player health.",
    "effectHandlerId": "cinderwell.augment.heal_now",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_player_health",
        "amount": 8
      }
    ]
  },
  {
    "id": "cinderwell-heal-later",
    "name": "Heal Later",
    "tier": "gold",
    "category": "rules",
    "description": "Restore 12 player health after 3 rounds.",
    "effectHandlerId": "cinderwell.augment.heal_later",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.heal_later",
        "value": 12
      }
    ]
  },
  {
    "id": "cinderwell-max-health-up",
    "name": "Max Health Up",
    "tier": "prismatic",
    "category": "rules",
    "description": "Raise your maximum player health by 15 and restore 15 health.",
    "effectHandlerId": "cinderwell.augment.max_health_up",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_player_health",
        "amount": 15
      },
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.max_health_up",
        "value": 15
      }
    ]
  },
  {
    "id": "cinderwell-interest-then-combat",
    "name": "Interest Then Combat",
    "tier": "silver",
    "category": "rules",
    "description": "Interest is granted after combat instead of before, for this player only.",
    "effectHandlerId": "cinderwell.augment.interest_then_combat",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.interest_after_combat",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-simultaneous-shop",
    "name": "Simultaneous Shop",
    "tier": "gold",
    "category": "rules",
    "description": "Your shop refreshes at the same time as income, before augment selection.",
    "effectHandlerId": "cinderwell.augment.simultaneous_shop",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.simultaneous_shop",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-ready-skip",
    "name": "Ready Skip",
    "tier": "silver",
    "category": "rules",
    "description": "You may ready early to shorten planning only for yourself. Other players are unaffected.",
    "effectHandlerId": "cinderwell.augment.ready_skip",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.ready_skip",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-scout-gold",
    "name": "Scout Gold",
    "tier": "silver",
    "category": "rules",
    "description": "The first time you inspect an opponent each round, gain 1 gold.",
    "effectHandlerId": "cinderwell.augment.scout_gold",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.scout_gold",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-placement-insurance",
    "name": "Placement Insurance",
    "tier": "gold",
    "category": "rules",
    "description": "If you would be eliminated with a tied health total, you survive one extra combat.",
    "effectHandlerId": "cinderwell.augment.placement_insurance",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.placement_insurance",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-pool-return-bonus",
    "name": "Pool Return Bonus",
    "tier": "gold",
    "category": "rules",
    "description": "When an opponent is eliminated, gain 2 gold.",
    "effectHandlerId": "cinderwell.augment.pool_return_bonus",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.pool_return_bonus",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-augment-skip-gold",
    "name": "Augment Skip Gold",
    "tier": "silver",
    "category": "rules",
    "description": "You may skip a future augment offer to gain 8 gold.",
    "effectHandlerId": "cinderwell.augment.augment_skip_gold",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.augment_skip_gold",
        "value": 8
      }
    ]
  },
  {
    "id": "cinderwell-augment-keep-two",
    "name": "Augment Keep Two",
    "tier": "prismatic",
    "category": "rules",
    "description": "On the next augment round, you may keep two augments from the offer and skip the following augment round.",
    "effectHandlerId": "cinderwell.augment.augment_keep_two",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.augment_keep_two",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-tier-bias-silver",
    "name": "Tier Bias Silver",
    "tier": "silver",
    "category": "rules",
    "description": "The next augment offer is more likely to include silver augments.",
    "effectHandlerId": "cinderwell.augment.tier_bias_silver",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.tier_bias_silver",
        "value": "silver"
      }
    ]
  },
  {
    "id": "cinderwell-tier-bias-gold",
    "name": "Tier Bias Gold",
    "tier": "gold",
    "category": "rules",
    "description": "The next augment offer is more likely to include gold augments.",
    "effectHandlerId": "cinderwell.augment.tier_bias_gold",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.tier_bias_gold",
        "value": "gold"
      }
    ]
  },
  {
    "id": "cinderwell-tier-bias-prismatic",
    "name": "Tier Bias Prismatic",
    "tier": "prismatic",
    "category": "rules",
    "description": "The next augment offer is more likely to include a prismatic augment.",
    "effectHandlerId": "cinderwell.augment.tier_bias_prismatic",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.tier_bias_prismatic",
        "value": "prismatic"
      }
    ]
  },
  {
    "id": "cinderwell-category-bias-combat",
    "name": "Category Bias Combat",
    "tier": "gold",
    "category": "rules",
    "description": "The next augment offer prefers combat augments.",
    "effectHandlerId": "cinderwell.augment.category_bias_combat",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.category_bias_combat",
        "value": "combat"
      }
    ]
  },
  {
    "id": "cinderwell-category-bias-economy",
    "name": "Category Bias Economy",
    "tier": "gold",
    "category": "rules",
    "description": "The next augment offer prefers economy augments.",
    "effectHandlerId": "cinderwell.augment.category_bias_economy",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.category_bias_economy",
        "value": "economy"
      }
    ]
  },
  {
    "id": "cinderwell-rule-rewrite-lite",
    "name": "Rule Rewrite Lite",
    "tier": "prismatic",
    "category": "rules",
    "description": "Win gold, loss gold, and base income can all be nonzero for you.",
    "effectHandlerId": "cinderwell.augment.rule_rewrite_lite",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "add_win_gold",
        "amount": 1
      },
      {
        "kind": "add_loss_gold",
        "amount": 1
      }
    ]
  },
  {
    "id": "cinderwell-hearth-constitution",
    "name": "Hearth Constitution",
    "tier": "prismatic",
    "category": "rules",
    "description": "Gain 1 bench slot, 1 augment reroll, and 6 gold.",
    "effectHandlerId": "cinderwell.augment.hearth_constitution",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "extra_bench_slot",
        "amount": 1
      },
      {
        "kind": "augment_reroll",
        "amount": 1
      },
      {
        "kind": "grant_gold",
        "amount": 6
      }
    ]
  },
  {
    "id": "cinderwell-quiet-round",
    "name": "Quiet Round",
    "tier": "gold",
    "category": "rules",
    "description": "Skip the next player combat. You take no damage and gain no win or loss gold.",
    "effectHandlerId": "cinderwell.augment.quiet_round",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.quiet_round",
        "value": true
      }
    ]
  }
];
