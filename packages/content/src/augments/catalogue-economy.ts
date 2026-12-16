import type { CinderwellAugmentCatalogueEntry } from "./types.js";

export const CINDERWELL_ECONOMY_AUGMENTS: readonly CinderwellAugmentCatalogueEntry[] = [
  {
    "id": "cinderwell-ash-stipend",
    "name": "Ash Stipend",
    "tier": "silver",
    "category": "economy",
    "description": "Gain 4 gold immediately.",
    "effectHandlerId": "cinderwell.augment.ash_stipend",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_gold",
        "amount": 4
      }
    ]
  },
  {
    "id": "cinderwell-cinder-tithe",
    "name": "Cinder Tithe",
    "tier": "silver",
    "category": "economy",
    "description": "After each player combat, gain 1 gold.",
    "effectHandlerId": "cinderwell.augment.cinder_tithe",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "on_combat_gold",
        "outcome": "any",
        "amount": 1
      }
    ]
  },
  {
    "id": "cinderwell-kiln-interest",
    "name": "Kiln Interest",
    "tier": "gold",
    "category": "economy",
    "description": "Raise the interest cap by 1.",
    "effectHandlerId": "cinderwell.augment.kiln_interest",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "add_interest_cap",
        "amount": 1
      }
    ]
  },
  {
    "id": "cinderwell-slag-rebate",
    "name": "Slag Rebate",
    "tier": "silver",
    "category": "economy",
    "description": "Player-combat losses grant 2 gold.",
    "effectHandlerId": "cinderwell.augment.slag_rebate",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "on_combat_gold",
        "outcome": "loss",
        "amount": 2
      }
    ]
  },
  {
    "id": "cinderwell-bench-coin",
    "name": "Bench Coin",
    "tier": "silver",
    "category": "economy",
    "description": "Gain 1 gold for each occupied bench slot, up to 6 gold.",
    "effectHandlerId": "cinderwell.augment.bench_coin",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.bench_coin",
        "value": 6
      },
      {
        "kind": "grant_gold",
        "amount": 4
      }
    ]
  },
  {
    "id": "cinderwell-empty-purse-heat",
    "name": "Empty Purse Heat",
    "tier": "silver",
    "category": "economy",
    "description": "If you have fewer than 10 gold, gain 8 gold.",
    "effectHandlerId": "cinderwell.augment.empty_purse_heat",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_gold",
        "amount": 8,
        "when": {
          "kind": "gold_lt",
          "value": 10
        }
      }
    ]
  },
  {
    "id": "cinderwell-full-vault-spark",
    "name": "Full Vault Spark",
    "tier": "silver",
    "category": "economy",
    "description": "If you have at least 50 gold, gain 4 gold.",
    "effectHandlerId": "cinderwell.augment.full_vault_spark",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_gold",
        "amount": 4,
        "when": {
          "kind": "gold_gte",
          "value": 50
        }
      }
    ]
  },
  {
    "id": "cinderwell-win-coal",
    "name": "Win Coal",
    "tier": "silver",
    "category": "economy",
    "description": "Player-combat wins grant 1 extra gold.",
    "effectHandlerId": "cinderwell.augment.win_coal",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "add_win_gold",
        "amount": 1
      }
    ]
  },
  {
    "id": "cinderwell-streak-bellows",
    "name": "Streak Bellows",
    "tier": "gold",
    "category": "economy",
    "description": "Win and loss streak gold is increased by 1.",
    "effectHandlerId": "cinderwell.augment.streak_bellows",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "add_streak_gold",
        "amount": 1
      }
    ]
  },
  {
    "id": "cinderwell-delayed-ingot",
    "name": "Delayed Ingot",
    "tier": "gold",
    "category": "economy",
    "description": "Gain 12 gold after 3 rounds.",
    "effectHandlerId": "cinderwell.augment.delayed_ingot",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "delayed_gold",
        "amount": 12,
        "afterRounds": 3
      }
    ]
  },
  {
    "id": "cinderwell-well-loan",
    "name": "Well Loan",
    "tier": "gold",
    "category": "economy",
    "description": "Gain 16 gold now. Repay 4 gold at the start of the next 4 rounds.",
    "effectHandlerId": "cinderwell.augment.well_loan",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "loan",
        "goldNow": 16,
        "repayPerRound": 4,
        "rounds": 4
      }
    ]
  },
  {
    "id": "cinderwell-interest-kindling",
    "name": "Interest Kindling",
    "tier": "gold",
    "category": "economy",
    "description": "Interest is earned every 5 gold held instead of every 10.",
    "effectHandlerId": "cinderwell.augment.interest_kindling",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "set_interest_threshold",
        "goldPerInterest": 5
      }
    ]
  },
  {
    "id": "cinderwell-round-wage",
    "name": "Round Wage",
    "tier": "gold",
    "category": "economy",
    "description": "Gain 1 extra base income each round.",
    "effectHandlerId": "cinderwell.augment.round_wage",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "add_base_income",
        "amount": 1
      }
    ]
  },
  {
    "id": "cinderwell-loss-ledger",
    "name": "Loss Ledger",
    "tier": "silver",
    "category": "economy",
    "description": "The first player-combat loss each stage grants 3 gold.",
    "effectHandlerId": "cinderwell.augment.loss_ledger",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.loss_ledger",
        "value": 3
      }
    ]
  },
  {
    "id": "cinderwell-sell-spark",
    "name": "Sell Spark",
    "tier": "silver",
    "category": "economy",
    "description": "Selling a champion refunds 1 extra gold.",
    "effectHandlerId": "cinderwell.augment.sell_spark",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "on_sell_gold",
        "amount": 1,
        "minStar": 1
      }
    ]
  },
  {
    "id": "cinderwell-star-sellback",
    "name": "Star Sellback",
    "tier": "gold",
    "category": "economy",
    "description": "Selling a 2-star or stronger champion refunds 2 extra gold.",
    "effectHandlerId": "cinderwell.augment.star_sellback",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "on_sell_gold",
        "amount": 2,
        "minStar": 2
      }
    ]
  },
  {
    "id": "cinderwell-stage-wage",
    "name": "Stage Wage",
    "tier": "gold",
    "category": "economy",
    "description": "Gain 3 gold at the start of each stage.",
    "effectHandlerId": "cinderwell.augment.stage_wage",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "stage_start_gold",
        "amount": 3
      }
    ]
  },
  {
    "id": "cinderwell-pyre-cinder",
    "name": "Pyre Cinder",
    "tier": "silver",
    "category": "economy",
    "description": "PvE round wins grant 2 gold.",
    "effectHandlerId": "cinderwell.augment.pyre_cinder",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.pyre_cinder",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-interest-ember",
    "name": "Interest Ember",
    "tier": "silver",
    "category": "economy",
    "description": "While holding at least 30 gold, gain 1 extra interest.",
    "effectHandlerId": "cinderwell.augment.interest_ember",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.interest_ember",
        "value": 30
      }
    ]
  },
  {
    "id": "cinderwell-reserve-spark",
    "name": "Reserve Spark",
    "tier": "silver",
    "category": "economy",
    "description": "If your shop is locked, gain 2 gold.",
    "effectHandlerId": "cinderwell.augment.reserve_spark",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_gold",
        "amount": 2,
        "when": {
          "kind": "shop_locked"
        }
      }
    ]
  },
  {
    "id": "cinderwell-champion-bounty",
    "name": "Champion Bounty",
    "tier": "gold",
    "category": "economy",
    "description": "The first time you field a 3-star champion, gain 10 gold.",
    "effectHandlerId": "cinderwell.augment.champion_bounty",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.champion_bounty",
        "value": 10
      }
    ]
  },
  {
    "id": "cinderwell-cost-bounty",
    "name": "Cost Bounty",
    "tier": "silver",
    "category": "economy",
    "description": "The first time you field a 5-cost champion, gain 4 gold.",
    "effectHandlerId": "cinderwell.augment.cost_bounty",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.cost_bounty",
        "value": 4
      }
    ]
  },
  {
    "id": "cinderwell-level-wage",
    "name": "Level Wage",
    "tier": "silver",
    "category": "economy",
    "description": "Each time you gain a level, gain 2 gold.",
    "effectHandlerId": "cinderwell.augment.level_wage",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "on_level_gold",
        "amount": 2
      }
    ]
  },
  {
    "id": "cinderwell-low-health-fund",
    "name": "Low Health Fund",
    "tier": "gold",
    "category": "economy",
    "description": "If you have 40 or less health, gain 10 gold.",
    "effectHandlerId": "cinderwell.augment.low_health_fund",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_gold",
        "amount": 10,
        "when": {
          "kind": "health_lte",
          "value": 40
        }
      }
    ]
  },
  {
    "id": "cinderwell-pair-interest",
    "name": "Pair Interest",
    "tier": "silver",
    "category": "economy",
    "description": "If your bench holds at least two copies of any champion, gain 2 gold.",
    "effectHandlerId": "cinderwell.augment.pair_interest",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.pair_interest",
        "value": 2
      },
      {
        "kind": "grant_gold",
        "amount": 2
      }
    ]
  },
  {
    "id": "cinderwell-unique-board-pay",
    "name": "Unique Board Pay",
    "tier": "gold",
    "category": "economy",
    "description": "Gain 1 gold for each unique trait on your board, up to 6 gold.",
    "effectHandlerId": "cinderwell.augment.unique_board_pay",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.unique_board_pay",
        "value": 6
      }
    ]
  },
  {
    "id": "cinderwell-itemized-wage",
    "name": "Itemized Wage",
    "tier": "silver",
    "category": "economy",
    "description": "Gain 1 gold for each completed item on your board, up to 5 gold.",
    "effectHandlerId": "cinderwell.augment.itemized_wage",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.itemized_wage",
        "value": 5
      }
    ]
  },
  {
    "id": "cinderwell-quiet-income",
    "name": "Quiet Income",
    "tier": "prismatic",
    "category": "economy",
    "description": "Win gold becomes 0. Base income is increased by 3.",
    "effectHandlerId": "cinderwell.augment.quiet_income",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "add_win_gold",
        "amount": -1
      },
      {
        "kind": "add_base_income",
        "amount": 3
      }
    ]
  },
  {
    "id": "cinderwell-aggressive-purse",
    "name": "Aggressive Purse",
    "tier": "gold",
    "category": "economy",
    "description": "Win gold is increased by 2. Interest cap is reduced by 1.",
    "effectHandlerId": "cinderwell.augment.aggressive_purse",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "add_win_gold",
        "amount": 2
      },
      {
        "kind": "add_interest_cap",
        "amount": -1
      }
    ]
  },
  {
    "id": "cinderwell-patient-vault",
    "name": "Patient Vault",
    "tier": "gold",
    "category": "economy",
    "description": "Skip interest this round. Gain 6 gold at the start of the next 2 rounds.",
    "effectHandlerId": "cinderwell.augment.patient_vault",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.patient_vault",
        "value": true
      },
      {
        "kind": "delayed_gold",
        "amount": 6,
        "afterRounds": 1
      },
      {
        "kind": "delayed_gold",
        "amount": 6,
        "afterRounds": 2
      }
    ]
  },
  {
    "id": "cinderwell-last-copy-rebate",
    "name": "Last Copy Rebate",
    "tier": "gold",
    "category": "economy",
    "description": "When you buy the last remaining copy of a champion from the shared pool, gain 3 gold.",
    "effectHandlerId": "cinderwell.augment.last_copy_rebate",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.last_copy_rebate",
        "value": 3
      }
    ]
  },
  {
    "id": "cinderwell-reroll-refund",
    "name": "Reroll Refund",
    "tier": "silver",
    "category": "economy",
    "description": "Every fourth shop reroll refunds 1 gold.",
    "effectHandlerId": "cinderwell.augment.reroll_refund",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.reroll_refund",
        "value": 4
      }
    ]
  },
  {
    "id": "cinderwell-buy-streak-coin",
    "name": "Buy Streak Coin",
    "tier": "silver",
    "category": "economy",
    "description": "Buying 3 champions in one planning phase grants 2 gold.",
    "effectHandlerId": "cinderwell.augment.buy_streak_coin",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.buy_streak_coin",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-sell-streak-coin",
    "name": "Sell Streak Coin",
    "tier": "silver",
    "category": "economy",
    "description": "Selling 3 champions in one planning phase grants 3 gold.",
    "effectHandlerId": "cinderwell.augment.sell_streak_coin",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.sell_streak_coin",
        "value": 3
      }
    ]
  },
  {
    "id": "cinderwell-full-bench-wage",
    "name": "Full Bench Wage",
    "tier": "silver",
    "category": "economy",
    "description": "If your bench is full, gain 3 gold.",
    "effectHandlerId": "cinderwell.augment.full_bench_wage",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_gold",
        "amount": 3,
        "when": {
          "kind": "bench_full"
        }
      }
    ]
  },
  {
    "id": "cinderwell-full-board-wage",
    "name": "Full Board Wage",
    "tier": "gold",
    "category": "economy",
    "description": "If your board is at capacity, gain 1 gold at the start of each round.",
    "effectHandlerId": "cinderwell.augment.full_board_wage",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.full_board_wage",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-underdog-dividend",
    "name": "Underdog Dividend",
    "tier": "gold",
    "category": "economy",
    "description": "If you have the lowest health among living players, gain 5 gold now.",
    "effectHandlerId": "cinderwell.augment.underdog_dividend",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.underdog_dividend",
        "value": 5
      },
      {
        "kind": "grant_gold",
        "amount": 5,
        "when": {
          "kind": "health_lte",
          "value": 50
        }
      }
    ]
  },
  {
    "id": "cinderwell-stage-finale-purse",
    "name": "Stage Finale Purse",
    "tier": "gold",
    "category": "economy",
    "description": "Winning a stage finale PvE round grants 6 gold.",
    "effectHandlerId": "cinderwell.augment.stage_finale_purse",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.stage_finale_purse",
        "value": 6
      }
    ]
  },
  {
    "id": "cinderwell-carousel-coin",
    "name": "Carousel Coin",
    "tier": "silver",
    "category": "economy",
    "description": "After a shared draft round, gain 2 gold.",
    "effectHandlerId": "cinderwell.augment.carousel_coin",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.carousel_coin",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-augment-echo-gold",
    "name": "Augment Echo Gold",
    "tier": "silver",
    "category": "economy",
    "description": "The next augment you take also grants 4 gold.",
    "effectHandlerId": "cinderwell.augment.augment_echo_gold",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.augment_echo_gold",
        "value": 4
      }
    ]
  },
  {
    "id": "cinderwell-prismatic-purse",
    "name": "Prismatic Purse",
    "tier": "prismatic",
    "category": "economy",
    "description": "Gain 20 gold immediately.",
    "effectHandlerId": "cinderwell.augment.prismatic_purse",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_gold",
        "amount": 20
      }
    ]
  },
  {
    "id": "cinderwell-golden-hearth",
    "name": "Golden Hearth",
    "tier": "prismatic",
    "category": "economy",
    "description": "Gain 12 gold and raise the interest cap by 1.",
    "effectHandlerId": "cinderwell.augment.golden_hearth",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_gold",
        "amount": 12
      },
      {
        "kind": "add_interest_cap",
        "amount": 1
      }
    ]
  },
  {
    "id": "cinderwell-ember-dividend",
    "name": "Ember Dividend",
    "tier": "gold",
    "category": "economy",
    "description": "Player-combat wins grant 1 gold for each surviving ally, up to 4 gold.",
    "effectHandlerId": "cinderwell.augment.ember_dividend",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.ember_dividend",
        "value": 4
      }
    ]
  },
  {
    "id": "cinderwell-defeat-kindling",
    "name": "Defeat Kindling",
    "tier": "silver",
    "category": "economy",
    "description": "Player-combat losses grant 1 gold for each surviving enemy, up to 4 gold.",
    "effectHandlerId": "cinderwell.augment.defeat_kindling",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.defeat_kindling",
        "value": 4
      }
    ]
  },
  {
    "id": "cinderwell-interest-shield",
    "name": "Interest Shield",
    "tier": "gold",
    "category": "economy",
    "description": "Once each stage, interest is paid even if you are below the usual gold threshold.",
    "effectHandlerId": "cinderwell.augment.interest_shield",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.interest_shield",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-stored-heat",
    "name": "Stored Heat",
    "tier": "gold",
    "category": "economy",
    "description": "Bank 0 gold now. After 2 rounds, gain 14 gold.",
    "effectHandlerId": "cinderwell.augment.stored_heat",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "delayed_gold",
        "amount": 14,
        "afterRounds": 2
      }
    ]
  },
  {
    "id": "cinderwell-compound-cinder",
    "name": "Compound Cinder",
    "tier": "gold",
    "category": "economy",
    "description": "For the next 3 rounds, gain extra gold equal to the interest you earned that round.",
    "effectHandlerId": "cinderwell.augment.compound_cinder",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.compound_cinder",
        "value": 3
      }
    ]
  },
  {
    "id": "cinderwell-zero-purse-burst",
    "name": "Zero Purse Burst",
    "tier": "silver",
    "category": "economy",
    "description": "If you have 0 gold, gain 7 gold.",
    "effectHandlerId": "cinderwell.augment.zero_purse_burst",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_gold",
        "amount": 7,
        "when": {
          "kind": "gold_lt",
          "value": 1
        }
      }
    ]
  },
  {
    "id": "cinderwell-tenfold-wick",
    "name": "Tenfold Wick",
    "tier": "silver",
    "category": "economy",
    "description": "If your gold is a multiple of 10, gain 3 gold.",
    "effectHandlerId": "cinderwell.augment.tenfold_wick",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_gold",
        "amount": 3,
        "when": {
          "kind": "gold_multiple",
          "value": 10
        }
      }
    ]
  },
  {
    "id": "cinderwell-odd-coin",
    "name": "Odd Coin",
    "tier": "silver",
    "category": "economy",
    "description": "If your gold is odd, gain 2 gold.",
    "effectHandlerId": "cinderwell.augment.odd_coin",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_gold",
        "amount": 2,
        "when": {
          "kind": "gold_parity",
          "parity": "odd"
        }
      }
    ]
  },
  {
    "id": "cinderwell-even-coin",
    "name": "Even Coin",
    "tier": "silver",
    "category": "economy",
    "description": "If your gold is even, gain 2 gold.",
    "effectHandlerId": "cinderwell.augment.even_coin",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_gold",
        "amount": 2,
        "when": {
          "kind": "gold_parity",
          "parity": "even"
        }
      }
    ]
  },
  {
    "id": "cinderwell-first-blood-purse",
    "name": "First Blood Purse",
    "tier": "silver",
    "category": "economy",
    "description": "Your first player-combat win after taking this augment grants 5 gold.",
    "effectHandlerId": "cinderwell.augment.first_blood_purse",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.first_blood_purse",
        "value": 5
      }
    ]
  },
  {
    "id": "cinderwell-comeback-purse",
    "name": "Comeback Purse",
    "tier": "gold",
    "category": "economy",
    "description": "After 3 player-combat losses in a row, gain 8 gold once.",
    "effectHandlerId": "cinderwell.augment.comeback_purse",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.comeback_purse",
        "value": 8
      }
    ]
  },
  {
    "id": "cinderwell-victory-lap-purse",
    "name": "Victory Lap Purse",
    "tier": "gold",
    "category": "economy",
    "description": "After 3 player-combat wins in a row, gain 6 gold once.",
    "effectHandlerId": "cinderwell.augment.victory_lap_purse",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.victory_lap_purse",
        "value": 6
      }
    ]
  },
  {
    "id": "cinderwell-stage-two-seed",
    "name": "Stage Two Seed",
    "tier": "gold",
    "category": "economy",
    "description": "If the current stage is 2 or earlier, gain 10 gold.",
    "effectHandlerId": "cinderwell.augment.stage_two_seed",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_gold",
        "amount": 10,
        "when": {
          "kind": "stage_lte",
          "value": 2
        }
      }
    ]
  },
  {
    "id": "cinderwell-late-hearth-fund",
    "name": "Late Hearth Fund",
    "tier": "gold",
    "category": "economy",
    "description": "If the current stage is 4 or later, gain 14 gold.",
    "effectHandlerId": "cinderwell.augment.late_hearth_fund",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_gold",
        "amount": 14,
        "when": {
          "kind": "stage_gte",
          "value": 4
        }
      }
    ]
  },
  {
    "id": "cinderwell-kill-share",
    "name": "Kill Share",
    "tier": "gold",
    "category": "economy",
    "description": "Champion takedowns grant 1 gold, up to 4 gold each combat.",
    "effectHandlerId": "cinderwell.augment.kill_share",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "on_kill_gold",
        "amount": 1,
        "cap": 4
      }
    ]
  },
  {
    "id": "cinderwell-overflow-interest",
    "name": "Overflow Interest",
    "tier": "prismatic",
    "category": "economy",
    "description": "Gold above 50 grants 1 extra interest, still respecting a raised cap of 7.",
    "effectHandlerId": "cinderwell.augment.overflow_interest",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "add_interest_cap",
        "amount": 2
      },
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.overflow_interest",
        "value": 50
      }
    ]
  },
  {
    "id": "cinderwell-loss-income-flip",
    "name": "Loss Income Flip",
    "tier": "prismatic",
    "category": "economy",
    "description": "Player-combat losses grant 3 gold. Player-combat wins grant 0 extra gold.",
    "effectHandlerId": "cinderwell.augment.loss_income_flip",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "add_loss_gold",
        "amount": 3
      },
      {
        "kind": "add_win_gold",
        "amount": -1
      }
    ]
  },
  {
    "id": "cinderwell-bench-savings",
    "name": "Bench Savings",
    "tier": "gold",
    "category": "economy",
    "description": "Occupied bench slots count as 2 gold each toward interest, but not toward spendable gold.",
    "effectHandlerId": "cinderwell.augment.bench_savings",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "interest_from_bench"
      }
    ]
  },
  {
    "id": "cinderwell-hearth-dividend",
    "name": "Hearth Dividend",
    "tier": "prismatic",
    "category": "economy",
    "description": "Gain 4 gold at the start of every round.",
    "effectHandlerId": "cinderwell.augment.hearth_dividend",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "add_base_income",
        "amount": 4
      }
    ]
  },
  {
    "id": "cinderwell-tinder-cache",
    "name": "Tinder Cache",
    "tier": "silver",
    "category": "economy",
    "description": "Gain 5 gold and 1 free shop reroll.",
    "effectHandlerId": "cinderwell.augment.tinder_cache",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_gold",
        "amount": 5
      },
      {
        "kind": "grant_free_rerolls",
        "amount": 1
      }
    ]
  },
  {
    "id": "cinderwell-slag-bond",
    "name": "Slag Bond",
    "tier": "gold",
    "category": "economy",
    "description": "Gain 9 gold. You cannot gain interest for the next 2 rounds.",
    "effectHandlerId": "cinderwell.augment.slag_bond",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_gold",
        "amount": 9
      },
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.slag_bond",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-kiln-payroll",
    "name": "Kiln Payroll",
    "tier": "gold",
    "category": "economy",
    "description": "Gain 1 gold for each champion on your board.",
    "effectHandlerId": "cinderwell.augment.kiln_payroll",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.kiln_payroll",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-cinder-escrow",
    "name": "Cinder Escrow",
    "tier": "prismatic",
    "category": "economy",
    "description": "Gain 8 gold now and 8 gold after 4 rounds.",
    "effectHandlerId": "cinderwell.augment.cinder_escrow",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_gold",
        "amount": 8
      },
      {
        "kind": "delayed_gold",
        "amount": 8,
        "afterRounds": 4
      }
    ]
  }
];
