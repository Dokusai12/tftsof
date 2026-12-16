import type { CinderwellAugmentCatalogueEntry } from "./types.js";

export const CINDERWELL_LEVELS_AUGMENTS: readonly CinderwellAugmentCatalogueEntry[] = [
  {
    "id": "cinderwell-quick-wick-levels",
    "name": "Quick Wick Levels",
    "tier": "silver",
    "category": "levels",
    "description": "Each level costs 2 less XP.",
    "effectHandlerId": "cinderwell.augment.quick_wick_levels",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "xp_cost_delta",
        "amount": -2
      }
    ]
  },
  {
    "id": "cinderwell-deep-wick-levels",
    "name": "Deep Wick Levels",
    "tier": "gold",
    "category": "levels",
    "description": "Each level costs 4 less XP.",
    "effectHandlerId": "cinderwell.augment.deep_wick_levels",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "xp_cost_delta",
        "amount": -4
      }
    ]
  },
  {
    "id": "cinderwell-bonus-passive-xp",
    "name": "Bonus Passive Xp",
    "tier": "gold",
    "category": "levels",
    "description": "Gain 2 extra XP at the end of each round.",
    "effectHandlerId": "cinderwell.augment.bonus_passive_xp",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "passive_xp_delta",
        "amount": 2
      }
    ]
  },
  {
    "id": "cinderwell-loss-xp",
    "name": "Loss Xp",
    "tier": "silver",
    "category": "levels",
    "description": "Player-combat losses grant 2 XP.",
    "effectHandlerId": "cinderwell.augment.loss_xp",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.loss_xp",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-win-xp",
    "name": "Win Xp",
    "tier": "silver",
    "category": "levels",
    "description": "Player-combat wins grant 2 XP.",
    "effectHandlerId": "cinderwell.augment.win_xp",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.win_xp",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-immediate-xp",
    "name": "Immediate Xp",
    "tier": "silver",
    "category": "levels",
    "description": "Gain 4 XP immediately.",
    "effectHandlerId": "cinderwell.augment.immediate_xp",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_xp",
        "amount": 4
      }
    ]
  },
  {
    "id": "cinderwell-heap-of-xp",
    "name": "Heap Of Xp",
    "tier": "gold",
    "category": "levels",
    "description": "Gain 10 XP immediately.",
    "effectHandlerId": "cinderwell.augment.heap_of_xp",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_xp",
        "amount": 10
      }
    ]
  },
  {
    "id": "cinderwell-prismatic-studies",
    "name": "Prismatic Studies",
    "tier": "prismatic",
    "category": "levels",
    "description": "Gain 18 XP immediately.",
    "effectHandlerId": "cinderwell.augment.prismatic_studies",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_xp",
        "amount": 18
      }
    ]
  },
  {
    "id": "cinderwell-delayed-studies",
    "name": "Delayed Studies",
    "tier": "gold",
    "category": "levels",
    "description": "Gain 8 XP after 2 rounds.",
    "effectHandlerId": "cinderwell.augment.delayed_studies",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "delayed_xp",
        "amount": 8,
        "afterRounds": 2
      }
    ]
  },
  {
    "id": "cinderwell-cheaper-buy-xp",
    "name": "Cheaper Buy Xp",
    "tier": "gold",
    "category": "levels",
    "description": "Buying XP costs 3 gold for 4 XP.",
    "effectHandlerId": "cinderwell.augment.cheaper_buy_xp",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "buy_xp_bundle",
        "goldCost": 3,
        "xpAmount": 4
      }
    ]
  },
  {
    "id": "cinderwell-richer-buy-xp",
    "name": "Richer Buy Xp",
    "tier": "prismatic",
    "category": "levels",
    "description": "Buying XP costs 4 gold for 6 XP.",
    "effectHandlerId": "cinderwell.augment.richer_buy_xp",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "buy_xp_bundle",
        "goldCost": 4,
        "xpAmount": 6
      }
    ]
  },
  {
    "id": "cinderwell-level-gold-refund",
    "name": "Level Gold Refund",
    "tier": "silver",
    "category": "levels",
    "description": "Buying XP also grants 1 gold back.",
    "effectHandlerId": "cinderwell.augment.level_gold_refund",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.level_gold_refund",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-stage-level-gift",
    "name": "Stage Level Gift",
    "tier": "gold",
    "category": "levels",
    "description": "At the start of stage 4, gain 8 XP.",
    "effectHandlerId": "cinderwell.augment.stage_level_gift",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.stage_level_gift",
        "value": 8
      }
    ]
  },
  {
    "id": "cinderwell-early-level-gift",
    "name": "Early Level Gift",
    "tier": "silver",
    "category": "levels",
    "description": "If you are level 5 or lower, gain 6 XP.",
    "effectHandlerId": "cinderwell.augment.early_level_gift",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_xp",
        "amount": 6,
        "when": {
          "kind": "level_lte",
          "value": 5
        }
      }
    ]
  },
  {
    "id": "cinderwell-late-level-gift",
    "name": "Late Level Gift",
    "tier": "gold",
    "category": "levels",
    "description": "If you are level 8 or higher, gain 10 XP.",
    "effectHandlerId": "cinderwell.augment.late_level_gift",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_xp",
        "amount": 10,
        "when": {
          "kind": "level_gte",
          "value": 8
        }
      }
    ]
  },
  {
    "id": "cinderwell-extra-board-slot",
    "name": "Extra Board Slot",
    "tier": "prismatic",
    "category": "levels",
    "description": "Gain 1 extra deployment slot.",
    "effectHandlerId": "cinderwell.augment.extra_board_slot",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "extra_board_slot",
        "amount": 1
      }
    ]
  },
  {
    "id": "cinderwell-level-eight-slot",
    "name": "Level Eight Slot",
    "tier": "gold",
    "category": "levels",
    "description": "While level 8 or higher, gain 1 extra deployment slot.",
    "effectHandlerId": "cinderwell.augment.level_eight_slot",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.level_eight_slot",
        "value": 8
      },
      {
        "kind": "extra_board_slot",
        "amount": 1
      }
    ]
  },
  {
    "id": "cinderwell-small-board-power",
    "name": "Small Board Power",
    "tier": "gold",
    "category": "levels",
    "description": "If you field fewer champions than your level, those champions gain 12% damage amplification.",
    "effectHandlerId": "cinderwell.augment.small_board_power",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.small_board_power",
        "value": 12
      }
    ]
  },
  {
    "id": "cinderwell-full-board-power",
    "name": "Full Board Power",
    "tier": "silver",
    "category": "levels",
    "description": "If your board is at capacity, your team gains 80 health.",
    "effectHandlerId": "cinderwell.augment.full_board_power",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "team_stat",
        "stat": "health",
        "amount": 80,
        "target": "team",
        "when": {
          "kind": "board_full"
        }
      }
    ]
  },
  {
    "id": "cinderwell-level-health",
    "name": "Level Health",
    "tier": "silver",
    "category": "levels",
    "description": "Your team gains 12 health per player level.",
    "effectHandlerId": "cinderwell.augment.level_health",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.level_health",
        "value": 12
      }
    ]
  },
  {
    "id": "cinderwell-level-damage",
    "name": "Level Damage",
    "tier": "gold",
    "category": "levels",
    "description": "Your team gains 2 attack damage per player level.",
    "effectHandlerId": "cinderwell.augment.level_damage",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.level_damage",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-level-ability",
    "name": "Level Ability",
    "tier": "gold",
    "category": "levels",
    "description": "Your team gains 2 ability power per player level.",
    "effectHandlerId": "cinderwell.augment.level_ability",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.level_ability",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-underlevel-shop",
    "name": "Underlevel Shop",
    "tier": "gold",
    "category": "levels",
    "description": "Shop odds use the table for one level higher.",
    "effectHandlerId": "cinderwell.augment.underlevel_shop",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.underlevel_shop",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-overlevel-cap",
    "name": "Overlevel Cap",
    "tier": "prismatic",
    "category": "levels",
    "description": "You may reach one level above the usual cap if a later ruleset publishes that cap.",
    "effectHandlerId": "cinderwell.augment.overlevel_cap",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.overlevel_cap",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-xp-on-reroll",
    "name": "Xp On Reroll",
    "tier": "silver",
    "category": "levels",
    "description": "Every 5 shop rerolls grant 2 XP.",
    "effectHandlerId": "cinderwell.augment.xp_on_reroll",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.xp_on_reroll",
        "value": 5
      }
    ]
  },
  {
    "id": "cinderwell-xp-on-interest",
    "name": "Xp On Interest",
    "tier": "gold",
    "category": "levels",
    "description": "Each interest gold you earn also grants 1 XP, up to 3 XP per round.",
    "effectHandlerId": "cinderwell.augment.xp_on_interest",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.xp_on_interest",
        "value": 3
      }
    ]
  },
  {
    "id": "cinderwell-free-level-after-loss",
    "name": "Free Level After Loss",
    "tier": "prismatic",
    "category": "levels",
    "description": "After 4 losses in a row, gain a free level once.",
    "effectHandlerId": "cinderwell.augment.free_level_after_loss",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.free_level_after_loss",
        "value": 4
      }
    ]
  },
  {
    "id": "cinderwell-level-after-three-star",
    "name": "Level After Three Star",
    "tier": "gold",
    "category": "levels",
    "description": "The first 3-star champion you field grants 6 XP.",
    "effectHandlerId": "cinderwell.augment.level_after_three_star",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.level_after_three_star",
        "value": 6
      }
    ]
  },
  {
    "id": "cinderwell-bench-xp",
    "name": "Bench Xp",
    "tier": "silver",
    "category": "levels",
    "description": "If your bench is full at round end, gain 2 XP.",
    "effectHandlerId": "cinderwell.augment.bench_xp",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.bench_xp",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-empty-bench-xp",
    "name": "Empty Bench Xp",
    "tier": "silver",
    "category": "levels",
    "description": "If your bench is empty at round end, gain 2 XP.",
    "effectHandlerId": "cinderwell.augment.empty_bench_xp",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.empty_bench_xp",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-buy-xp-twice",
    "name": "Buy Xp Twice",
    "tier": "gold",
    "category": "levels",
    "description": "The first two XP purchases each round cost 1 less gold.",
    "effectHandlerId": "cinderwell.augment.buy_xp_twice",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.buy_xp_twice",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-no-buy-xp-gold",
    "name": "No Buy Xp Gold",
    "tier": "prismatic",
    "category": "levels",
    "description": "You cannot buy XP. Gain 4 XP at the end of each round instead of the usual passive amount.",
    "effectHandlerId": "cinderwell.augment.no_buy_xp_gold",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "passive_xp_delta",
        "amount": 2
      },
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.no_buy_xp",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-level-six-spike",
    "name": "Level Six Spike",
    "tier": "gold",
    "category": "levels",
    "description": "When you reach level 6, gain 8 gold and 1 component.",
    "effectHandlerId": "cinderwell.augment.level_six_spike",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.level_six_spike",
        "value": 6
      }
    ]
  },
  {
    "id": "cinderwell-level-nine-spike",
    "name": "Level Nine Spike",
    "tier": "prismatic",
    "category": "levels",
    "description": "When you reach level 9, gain 1 completed item and 10 gold.",
    "effectHandlerId": "cinderwell.augment.level_nine_spike",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.level_nine_spike",
        "value": 9
      }
    ]
  },
  {
    "id": "cinderwell-slow-then-fast",
    "name": "Slow Then Fast",
    "tier": "gold",
    "category": "levels",
    "description": "Passive XP is 0 for 2 rounds, then 4 for the rest of the match.",
    "effectHandlerId": "cinderwell.augment.slow_then_fast",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.slow_then_fast",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-study-break",
    "name": "Study Break",
    "tier": "silver",
    "category": "levels",
    "description": "Gain 2 XP now and 2 XP after the next round.",
    "effectHandlerId": "cinderwell.augment.study_break",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_xp",
        "amount": 2
      },
      {
        "kind": "delayed_xp",
        "amount": 2,
        "afterRounds": 1
      }
    ]
  },
  {
    "id": "cinderwell-hearth-curriculum",
    "name": "Hearth Curriculum",
    "tier": "prismatic",
    "category": "levels",
    "description": "Each level costs 3 less XP and you gain 1 extra XP each round.",
    "effectHandlerId": "cinderwell.augment.hearth_curriculum",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "xp_cost_delta",
        "amount": -3
      },
      {
        "kind": "passive_xp_delta",
        "amount": 1
      }
    ]
  },
  {
    "id": "cinderwell-apprentice-ladder",
    "name": "Apprentice Ladder",
    "tier": "gold",
    "category": "levels",
    "description": "While below level 7, each level costs 3 less XP.",
    "effectHandlerId": "cinderwell.augment.apprentice_ladder",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.apprentice_ladder",
        "value": 7
      }
    ]
  },
  {
    "id": "cinderwell-master-ladder",
    "name": "Master Ladder",
    "tier": "gold",
    "category": "levels",
    "description": "While level 8 or higher, gain 3 extra XP each round.",
    "effectHandlerId": "cinderwell.augment.master_ladder",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.master_ladder",
        "value": 8
      }
    ]
  },
  {
    "id": "cinderwell-twin-board-cap",
    "name": "Twin Board Cap",
    "tier": "prismatic",
    "category": "levels",
    "description": "Gain 2 extra deployment slots, but your team has 8% less health.",
    "effectHandlerId": "cinderwell.augment.twin_board_cap",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "extra_board_slot",
        "amount": 2
      },
      {
        "kind": "team_stat",
        "stat": "health",
        "amount": -8,
        "target": "team"
      }
    ]
  }
];
