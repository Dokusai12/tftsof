import type { CinderwellAugmentCatalogueEntry } from "./types.js";

export const CINDERWELL_SHOPS_AUGMENTS: readonly CinderwellAugmentCatalogueEntry[] = [
  {
    "id": "cinderwell-sixth-offer",
    "name": "Sixth Offer",
    "tier": "gold",
    "category": "shops",
    "description": "Your shop shows 6 offers.",
    "effectHandlerId": "cinderwell.augment.sixth_offer",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "shop_offer_count",
        "amount": 1
      }
    ]
  },
  {
    "id": "cinderwell-seventh-offer",
    "name": "Seventh Offer",
    "tier": "prismatic",
    "category": "shops",
    "description": "Your shop shows 7 offers.",
    "effectHandlerId": "cinderwell.augment.seventh_offer",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "shop_offer_count",
        "amount": 2
      }
    ]
  },
  {
    "id": "cinderwell-cheap-rerolls",
    "name": "Cheap Rerolls",
    "tier": "gold",
    "category": "shops",
    "description": "Shop rerolls cost 1 gold.",
    "effectHandlerId": "cinderwell.augment.cheap_rerolls",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "reroll_cost_delta",
        "amount": -1
      }
    ]
  },
  {
    "id": "cinderwell-free-first-reroll",
    "name": "Free First Reroll",
    "tier": "silver",
    "category": "shops",
    "description": "The first reroll each round is free.",
    "effectHandlerId": "cinderwell.augment.free_first_reroll",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "free_shop_refresh_each_round",
        "amount": 1
      }
    ]
  },
  {
    "id": "cinderwell-two-free-rerolls",
    "name": "Two Free Rerolls",
    "tier": "gold",
    "category": "shops",
    "description": "The first two rerolls each round are free.",
    "effectHandlerId": "cinderwell.augment.two_free_rerolls",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "free_shop_refresh_each_round",
        "amount": 2
      }
    ]
  },
  {
    "id": "cinderwell-lock-remembers",
    "name": "Lock Remembers",
    "tier": "silver",
    "category": "shops",
    "description": "Shop lock persists between rounds until you unlock it.",
    "effectHandlerId": "cinderwell.augment.lock_remembers",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "shop_lock_persists"
      }
    ]
  },
  {
    "id": "cinderwell-guaranteed-one-cost",
    "name": "Guaranteed One Cost",
    "tier": "silver",
    "category": "shops",
    "description": "One shop slot is always a 1-cost champion.",
    "effectHandlerId": "cinderwell.augment.guaranteed_one_cost",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "guaranteed_shop_cost",
        "cost": 1,
        "slots": 1
      }
    ]
  },
  {
    "id": "cinderwell-guaranteed-two-cost",
    "name": "Guaranteed Two Cost",
    "tier": "silver",
    "category": "shops",
    "description": "One shop slot is always a 2-cost champion.",
    "effectHandlerId": "cinderwell.augment.guaranteed_two_cost",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "guaranteed_shop_cost",
        "cost": 2,
        "slots": 1
      }
    ]
  },
  {
    "id": "cinderwell-guaranteed-three-cost",
    "name": "Guaranteed Three Cost",
    "tier": "gold",
    "category": "shops",
    "description": "One shop slot is always a 3-cost champion.",
    "effectHandlerId": "cinderwell.augment.guaranteed_three_cost",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "guaranteed_shop_cost",
        "cost": 3,
        "slots": 1
      }
    ]
  },
  {
    "id": "cinderwell-guaranteed-four-cost",
    "name": "Guaranteed Four Cost",
    "tier": "gold",
    "category": "shops",
    "description": "One shop slot is always a 4-cost champion.",
    "effectHandlerId": "cinderwell.augment.guaranteed_four_cost",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "guaranteed_shop_cost",
        "cost": 4,
        "slots": 1
      }
    ]
  },
  {
    "id": "cinderwell-guaranteed-five-cost",
    "name": "Guaranteed Five Cost",
    "tier": "prismatic",
    "category": "shops",
    "description": "One shop slot is always a 5-cost or higher champion.",
    "effectHandlerId": "cinderwell.augment.guaranteed_five_cost",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "guaranteed_shop_cost",
        "cost": 5,
        "slots": 1
      }
    ]
  },
  {
    "id": "cinderwell-twin-one-costs",
    "name": "Twin One Costs",
    "tier": "gold",
    "category": "shops",
    "description": "Two shop slots are always 1-cost champions.",
    "effectHandlerId": "cinderwell.augment.twin_one_costs",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "guaranteed_shop_cost",
        "cost": 1,
        "slots": 2
      }
    ]
  },
  {
    "id": "cinderwell-reroll-after-buy",
    "name": "Reroll After Buy",
    "tier": "silver",
    "category": "shops",
    "description": "Buying a champion refreshes that slot once for free.",
    "effectHandlerId": "cinderwell.augment.reroll_after_buy",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.reroll_after_buy",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-frozen-right-slot",
    "name": "Frozen Right Slot",
    "tier": "gold",
    "category": "shops",
    "description": "The rightmost shop slot stays until purchased or you reroll twice.",
    "effectHandlerId": "cinderwell.augment.frozen_right_slot",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.frozen_right_slot",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-copy-magnet",
    "name": "Copy Magnet",
    "tier": "gold",
    "category": "shops",
    "description": "If you own a champion, the shop is more likely to offer another copy.",
    "effectHandlerId": "cinderwell.augment.copy_magnet",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.copy_magnet",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-pair-magnet",
    "name": "Pair Magnet",
    "tier": "prismatic",
    "category": "shops",
    "description": "If you own two copies of a champion, the next shop has a high chance to offer the third.",
    "effectHandlerId": "cinderwell.augment.pair_magnet",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.pair_magnet",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-trait-magnet",
    "name": "Trait Magnet",
    "tier": "gold",
    "category": "shops",
    "description": "Shop offers prefer champions that share a trait with your board.",
    "effectHandlerId": "cinderwell.augment.trait_magnet",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.trait_magnet",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-cost-magnet-low",
    "name": "Cost Magnet Low",
    "tier": "silver",
    "category": "shops",
    "description": "Shop odds shift toward 1-cost and 2-cost champions.",
    "effectHandlerId": "cinderwell.augment.cost_magnet_low",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.cost_magnet_low",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-cost-magnet-high",
    "name": "Cost Magnet High",
    "tier": "gold",
    "category": "shops",
    "description": "Shop odds shift toward 4-cost and 5-cost champions.",
    "effectHandlerId": "cinderwell.augment.cost_magnet_high",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.cost_magnet_high",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-discount-one-costs",
    "name": "Discount One Costs",
    "tier": "silver",
    "category": "shops",
    "description": "1-cost champions in your shop cost 0 gold.",
    "effectHandlerId": "cinderwell.augment.discount_one_costs",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.discount_one_costs",
        "value": 0
      }
    ]
  },
  {
    "id": "cinderwell-discount-twos",
    "name": "Discount Twos",
    "tier": "gold",
    "category": "shops",
    "description": "2-cost champions in your shop cost 1 gold.",
    "effectHandlerId": "cinderwell.augment.discount_twos",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.discount_twos",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-discount-high",
    "name": "Discount High",
    "tier": "prismatic",
    "category": "shops",
    "description": "4-cost and 5-cost champions in your shop cost 1 less gold.",
    "effectHandlerId": "cinderwell.augment.discount_high",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.discount_high",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-first-buy-free",
    "name": "First Buy Free",
    "tier": "gold",
    "category": "shops",
    "description": "The first champion you buy each round is free, up to 3 cost.",
    "effectHandlerId": "cinderwell.augment.first_buy_free",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.first_buy_free",
        "value": 3
      }
    ]
  },
  {
    "id": "cinderwell-sell-then-shop",
    "name": "Sell Then Shop",
    "tier": "silver",
    "category": "shops",
    "description": "Selling a champion refreshes one empty shop slot.",
    "effectHandlerId": "cinderwell.augment.sell_then_shop",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.sell_then_shop",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-locked-interest-shop",
    "name": "Locked Interest Shop",
    "tier": "gold",
    "category": "shops",
    "description": "While the shop is locked, you gain 1 extra gold at round start.",
    "effectHandlerId": "cinderwell.augment.locked_interest_shop",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.locked_interest_shop",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-reroll-cache",
    "name": "Reroll Cache",
    "tier": "gold",
    "category": "shops",
    "description": "Gain 4 free rerolls immediately.",
    "effectHandlerId": "cinderwell.augment.reroll_cache",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_free_rerolls",
        "amount": 4
      }
    ]
  },
  {
    "id": "cinderwell-reroll-vault",
    "name": "Reroll Vault",
    "tier": "prismatic",
    "category": "shops",
    "description": "Gain 8 free rerolls immediately.",
    "effectHandlerId": "cinderwell.augment.reroll_vault",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_free_rerolls",
        "amount": 8
      }
    ]
  },
  {
    "id": "cinderwell-shop-after-loss",
    "name": "Shop After Loss",
    "tier": "gold",
    "category": "shops",
    "description": "After a player-combat loss, your next shop is fully rerolled for free.",
    "effectHandlerId": "cinderwell.augment.shop_after_loss",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.shop_after_loss",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-shop-after-win",
    "name": "Shop After Win",
    "tier": "silver",
    "category": "shops",
    "description": "After a player-combat win, gain 1 free reroll.",
    "effectHandlerId": "cinderwell.augment.shop_after_win",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.shop_after_win",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-unique-shop",
    "name": "Unique Shop",
    "tier": "gold",
    "category": "shops",
    "description": "Your shop cannot offer two champions of the same cost in a single roll.",
    "effectHandlerId": "cinderwell.augment.unique_shop",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.unique_shop",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-no-duplicate-offers",
    "name": "No Duplicate Offers",
    "tier": "silver",
    "category": "shops",
    "description": "Your shop cannot show the same champion in two slots.",
    "effectHandlerId": "cinderwell.augment.no_duplicate_offers",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.no_duplicate_offers",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-level-shop-peek",
    "name": "Level Shop Peek",
    "tier": "gold",
    "category": "shops",
    "description": "One shop slot uses the odds table of the next level.",
    "effectHandlerId": "cinderwell.augment.level_shop_peek",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.level_shop_peek",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-bench-shop-return",
    "name": "Bench Shop Return",
    "tier": "silver",
    "category": "shops",
    "description": "Champions you sell return to your shop as a free reroll of one slot, once per round.",
    "effectHandlerId": "cinderwell.augment.bench_shop_return",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.bench_shop_return",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-expensive-refresh",
    "name": "Expensive Refresh",
    "tier": "prismatic",
    "category": "shops",
    "description": "Rerolls cost 3 gold, but each reroll grants 1 XP.",
    "effectHandlerId": "cinderwell.augment.expensive_refresh",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "reroll_cost_delta",
        "amount": 1
      },
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.expensive_refresh",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-free-refresh-round",
    "name": "Free Refresh Round",
    "tier": "gold",
    "category": "shops",
    "description": "All rerolls are free this round. Next round, rerolls cost 1 extra gold.",
    "effectHandlerId": "cinderwell.augment.free_refresh_round",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.free_refresh_round",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-shop-size-four",
    "name": "Shop Size Four",
    "tier": "silver",
    "category": "shops",
    "description": "Your shop shows 4 offers. Each champion bought grants 1 gold.",
    "effectHandlerId": "cinderwell.augment.shop_size_four",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "shop_offer_count",
        "amount": -1
      },
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.shop_size_four",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-champion-gift-two",
    "name": "Champion Gift Two",
    "tier": "silver",
    "category": "shops",
    "description": "Gain a random 2-cost champion.",
    "effectHandlerId": "cinderwell.augment.champion_gift_two",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_champion",
        "cost": 2,
        "starLevel": 1,
        "count": 1
      }
    ]
  },
  {
    "id": "cinderwell-champion-gift-three",
    "name": "Champion Gift Three",
    "tier": "gold",
    "category": "shops",
    "description": "Gain a random 3-cost champion.",
    "effectHandlerId": "cinderwell.augment.champion_gift_three",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_champion",
        "cost": 3,
        "starLevel": 1,
        "count": 1
      }
    ]
  },
  {
    "id": "cinderwell-champion-gift-four",
    "name": "Champion Gift Four",
    "tier": "gold",
    "category": "shops",
    "description": "Gain a random 4-cost champion.",
    "effectHandlerId": "cinderwell.augment.champion_gift_four",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_champion",
        "cost": 4,
        "starLevel": 1,
        "count": 1
      }
    ]
  },
  {
    "id": "cinderwell-champion-gift-five",
    "name": "Champion Gift Five",
    "tier": "prismatic",
    "category": "shops",
    "description": "Gain a random 5-cost champion.",
    "effectHandlerId": "cinderwell.augment.champion_gift_five",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_champion",
        "cost": 5,
        "starLevel": 1,
        "count": 1
      }
    ]
  },
  {
    "id": "cinderwell-two-star-gift",
    "name": "Two Star Gift",
    "tier": "prismatic",
    "category": "shops",
    "description": "Gain a random 2-star 2-cost champion.",
    "effectHandlerId": "cinderwell.augment.two_star_gift",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_champion",
        "cost": 2,
        "starLevel": 2,
        "count": 1
      }
    ]
  },
  {
    "id": "cinderwell-pair-of-gifts",
    "name": "Pair Of Gifts",
    "tier": "gold",
    "category": "shops",
    "description": "Gain two random 1-cost champions.",
    "effectHandlerId": "cinderwell.augment.pair_of_gifts",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_champion",
        "cost": 1,
        "starLevel": 1,
        "count": 2
      }
    ]
  },
  {
    "id": "cinderwell-shop-choice-cost",
    "name": "Shop Choice Cost",
    "tier": "gold",
    "category": "shops",
    "description": "Choose a cost. The next shop guarantees two champions of that cost.",
    "effectHandlerId": "cinderwell.augment.shop_choice_cost",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_choice",
        "options": [
          "cost-1",
          "cost-2",
          "cost-3",
          "cost-4",
          "cost-5"
        ]
      }
    ]
  },
  {
    "id": "cinderwell-hearth-market",
    "name": "Hearth Market",
    "tier": "prismatic",
    "category": "shops",
    "description": "Your shop shows 6 offers, and the first reroll each round is free.",
    "effectHandlerId": "cinderwell.augment.hearth_market",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "shop_offer_count",
        "amount": 1
      },
      {
        "kind": "free_shop_refresh_each_round",
        "amount": 1
      }
    ]
  }
];
