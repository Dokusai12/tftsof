import type { CinderwellAugmentCatalogueEntry } from "./types.js";

export const CINDERWELL_ITEMS_AUGMENTS: readonly CinderwellAugmentCatalogueEntry[] = [
  {
    "id": "cinderwell-component-drop",
    "name": "Component Drop",
    "tier": "silver",
    "category": "items",
    "description": "Gain 1 random component.",
    "effectHandlerId": "cinderwell.augment.component_drop",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "component",
        "count": 1
      }
    ]
  },
  {
    "id": "cinderwell-twin-components",
    "name": "Twin Components",
    "tier": "gold",
    "category": "items",
    "description": "Gain 2 random components.",
    "effectHandlerId": "cinderwell.augment.twin_components",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "component",
        "count": 2
      }
    ]
  },
  {
    "id": "cinderwell-completed-gift",
    "name": "Completed Gift",
    "tier": "gold",
    "category": "items",
    "description": "Gain 1 random completed item.",
    "effectHandlerId": "cinderwell.augment.completed_gift",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "completed",
        "count": 1
      }
    ]
  },
  {
    "id": "cinderwell-consumable-wick",
    "name": "Consumable Wick",
    "tier": "silver",
    "category": "items",
    "description": "Gain 1 random consumable.",
    "effectHandlerId": "cinderwell.augment.consumable_wick",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "consumable",
        "count": 1
      }
    ]
  },
  {
    "id": "cinderwell-emblem-spark",
    "name": "Emblem Spark",
    "tier": "gold",
    "category": "items",
    "description": "Gain 1 random emblem.",
    "effectHandlerId": "cinderwell.augment.emblem_spark",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "emblem",
        "count": 1
      }
    ]
  },
  {
    "id": "cinderwell-artifact-cinder",
    "name": "Artifact Cinder",
    "tier": "prismatic",
    "category": "items",
    "description": "Gain 1 random artifact.",
    "effectHandlerId": "cinderwell.augment.artifact_cinder",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "artifact",
        "count": 1
      }
    ]
  },
  {
    "id": "cinderwell-delayed-component",
    "name": "Delayed Component",
    "tier": "silver",
    "category": "items",
    "description": "Gain 1 random component after 2 rounds.",
    "effectHandlerId": "cinderwell.augment.delayed_component",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "delayed_item_kind",
        "itemKind": "component",
        "count": 1,
        "afterRounds": 2
      }
    ]
  },
  {
    "id": "cinderwell-delayed-completed",
    "name": "Delayed Completed",
    "tier": "prismatic",
    "category": "items",
    "description": "Gain 1 random completed item after 3 rounds.",
    "effectHandlerId": "cinderwell.augment.delayed_completed",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "delayed_item_kind",
        "itemKind": "completed",
        "count": 1,
        "afterRounds": 3
      }
    ]
  },
  {
    "id": "cinderwell-win-component",
    "name": "Win Component",
    "tier": "gold",
    "category": "items",
    "description": "Player-combat wins have a chance to drop a component. The first such win after taking this augment always drops one.",
    "effectHandlerId": "cinderwell.augment.win_component",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.win_component",
        "value": 1
      },
      {
        "kind": "grant_item_kind",
        "itemKind": "component",
        "count": 1
      }
    ]
  },
  {
    "id": "cinderwell-loss-component",
    "name": "Loss Component",
    "tier": "gold",
    "category": "items",
    "description": "After 2 player-combat losses, gain 1 random component.",
    "effectHandlerId": "cinderwell.augment.loss_component",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.loss_component",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-reforger-spark",
    "name": "Reforger Spark",
    "tier": "gold",
    "category": "items",
    "description": "Gain 2 item reforgers.",
    "effectHandlerId": "cinderwell.augment.reforger_spark",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "consumable",
        "count": 2
      },
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.reforger_spark",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-salvage-wick",
    "name": "Salvage Wick",
    "tier": "gold",
    "category": "items",
    "description": "Gain 1 salvage tool that removes items from a champion.",
    "effectHandlerId": "cinderwell.augment.salvage_wick",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "consumable",
        "count": 1
      },
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.salvage_wick",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-duplicator-ember",
    "name": "Duplicator Ember",
    "tier": "prismatic",
    "category": "items",
    "description": "Gain 1 champion duplicator.",
    "effectHandlerId": "cinderwell.augment.duplicator_ember",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "consumable",
        "count": 1
      },
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.duplicator_ember",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-extra-item-slot",
    "name": "Extra Item Slot",
    "tier": "prismatic",
    "category": "items",
    "description": "One champion may hold a fourth item.",
    "effectHandlerId": "cinderwell.augment.extra_item_slot",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "extra_item_slot",
        "amount": 1
      }
    ]
  },
  {
    "id": "cinderwell-tank-extra-slot",
    "name": "Tank Extra Slot",
    "tier": "gold",
    "category": "items",
    "description": "Tanks may hold a fourth item that must be a defensive component or completed defensive item.",
    "effectHandlerId": "cinderwell.augment.tank_extra_slot",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.tank_extra_slot",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-carry-extra-slot",
    "name": "Carry Extra Slot",
    "tier": "gold",
    "category": "items",
    "description": "The champion with the highest attack damage may hold a fourth offensive item.",
    "effectHandlerId": "cinderwell.augment.carry_extra_slot",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.carry_extra_slot",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-bench-item-keep",
    "name": "Bench Item Keep",
    "tier": "silver",
    "category": "items",
    "description": "Items remain on champions moved to the bench.",
    "effectHandlerId": "cinderwell.augment.bench_item_keep",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.bench_item_keep",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-sell-item-burst",
    "name": "Sell Item Burst",
    "tier": "gold",
    "category": "items",
    "description": "Selling a champion with items also grants 1 random component.",
    "effectHandlerId": "cinderwell.augment.sell_item_burst",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.sell_item_burst",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-combine-refund",
    "name": "Combine Refund",
    "tier": "gold",
    "category": "items",
    "description": "Combining two components into a completed item grants 2 gold.",
    "effectHandlerId": "cinderwell.augment.combine_refund",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.combine_refund",
        "value": 2
      }
    ]
  },
  {
    "id": "cinderwell-incomplete-kit",
    "name": "Incomplete Kit",
    "tier": "silver",
    "category": "items",
    "description": "Gain 1 component now and 1 component after your next player combat.",
    "effectHandlerId": "cinderwell.augment.incomplete_kit",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "component",
        "count": 1
      },
      {
        "kind": "delayed_item_kind",
        "itemKind": "component",
        "count": 1,
        "afterRounds": 1
      }
    ]
  },
  {
    "id": "cinderwell-radiant-spark",
    "name": "Radiant Spark",
    "tier": "prismatic",
    "category": "items",
    "description": "Gain 1 random completed item and upgrade it to a radiant version if a radiant exists for that item.",
    "effectHandlerId": "cinderwell.augment.radiant_spark",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "completed",
        "count": 1
      },
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.radiant_spark",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-emblem-pair",
    "name": "Emblem Pair",
    "tier": "prismatic",
    "category": "items",
    "description": "Gain 2 random emblems.",
    "effectHandlerId": "cinderwell.augment.emblem_pair",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "emblem",
        "count": 2
      }
    ]
  },
  {
    "id": "cinderwell-component-rain",
    "name": "Component Rain",
    "tier": "prismatic",
    "category": "items",
    "description": "Gain 4 random components.",
    "effectHandlerId": "cinderwell.augment.component_rain",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "component",
        "count": 4
      }
    ]
  },
  {
    "id": "cinderwell-stage-item-wage",
    "name": "Stage Item Wage",
    "tier": "gold",
    "category": "items",
    "description": "At the start of each stage, gain 1 random component.",
    "effectHandlerId": "cinderwell.augment.stage_item_wage",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.stage_item_wage",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-pyre-item-spark",
    "name": "Pyre Item Spark",
    "tier": "silver",
    "category": "items",
    "description": "The next PvE round drops 1 extra component.",
    "effectHandlerId": "cinderwell.augment.pyre_item_spark",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.pyre_item_spark",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-carousel-item-keep",
    "name": "Carousel Item Keep",
    "tier": "gold",
    "category": "items",
    "description": "Shared-draft champions keep any item they hold, and you also gain 1 component.",
    "effectHandlerId": "cinderwell.augment.carousel_item_keep",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "component",
        "count": 1
      },
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.carousel_item_keep",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-itemless-component",
    "name": "Itemless Component",
    "tier": "silver",
    "category": "items",
    "description": "If no champion on your board holds an item, gain 2 components.",
    "effectHandlerId": "cinderwell.augment.itemless_component",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "component",
        "count": 2
      },
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.itemless_component",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-full-item-payout",
    "name": "Full Item Payout",
    "tier": "gold",
    "category": "items",
    "description": "If a champion holds 3 items, gain 1 completed item.",
    "effectHandlerId": "cinderwell.augment.full_item_payout",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "completed",
        "count": 1
      },
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.full_item_payout",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-thrifty-combine",
    "name": "Thrifty Combine",
    "tier": "silver",
    "category": "items",
    "description": "The next completed item you craft also grants 3 gold.",
    "effectHandlerId": "cinderwell.augment.thrifty_combine",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.thrifty_combine",
        "value": 3
      }
    ]
  },
  {
    "id": "cinderwell-duplicate-component",
    "name": "Duplicate Component",
    "tier": "gold",
    "category": "items",
    "description": "The next component you gain is copied.",
    "effectHandlerId": "cinderwell.augment.duplicate_component",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.duplicate_component",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-unique-component-draw",
    "name": "Unique Component Draw",
    "tier": "gold",
    "category": "items",
    "description": "Gain 2 components that you do not already own.",
    "effectHandlerId": "cinderwell.augment.unique_component_draw",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "component",
        "count": 2
      },
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.unique_component_draw",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-emblem-from-trait",
    "name": "Emblem From Trait",
    "tier": "prismatic",
    "category": "items",
    "description": "Gain an emblem for the trait with the highest current count on your board.",
    "effectHandlerId": "cinderwell.augment.emblem_from_trait",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "emblem",
        "count": 1
      },
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.emblem_from_trait",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-artifact-or-completed",
    "name": "Artifact Or Completed",
    "tier": "prismatic",
    "category": "items",
    "description": "Choose a random artifact or two random completed items.",
    "effectHandlerId": "cinderwell.augment.artifact_or_completed",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_choice",
        "options": [
          "artifact",
          "two-completed"
        ]
      }
    ]
  },
  {
    "id": "cinderwell-component-choice",
    "name": "Component Choice",
    "tier": "gold",
    "category": "items",
    "description": "Choose 1 of 3 offered components.",
    "effectHandlerId": "cinderwell.augment.component_choice",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_choice",
        "options": [
          "component-a",
          "component-b",
          "component-c"
        ]
      }
    ]
  },
  {
    "id": "cinderwell-completed-choice",
    "name": "Completed Choice",
    "tier": "prismatic",
    "category": "items",
    "description": "Choose 1 of 3 offered completed items.",
    "effectHandlerId": "cinderwell.augment.completed_choice",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_choice",
        "options": [
          "completed-a",
          "completed-b",
          "completed-c"
        ]
      }
    ]
  },
  {
    "id": "cinderwell-item-remover-plus",
    "name": "Item Remover Plus",
    "tier": "silver",
    "category": "items",
    "description": "Gain 1 salvage tool and 1 component.",
    "effectHandlerId": "cinderwell.augment.item_remover_plus",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "consumable",
        "count": 1
      },
      {
        "kind": "grant_item_kind",
        "itemKind": "component",
        "count": 1
      }
    ]
  },
  {
    "id": "cinderwell-magnetic-bench",
    "name": "Magnetic Bench",
    "tier": "gold",
    "category": "items",
    "description": "Unequipped components on the bench automatically combine when a matching pair exists.",
    "effectHandlerId": "cinderwell.augment.magnetic_bench",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.magnetic_bench",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-overflow-item-drop",
    "name": "Overflow Item Drop",
    "tier": "gold",
    "category": "items",
    "description": "If your item bench is full, new items convert into 3 gold each.",
    "effectHandlerId": "cinderwell.augment.overflow_item_drop",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.overflow_item_drop",
        "value": 3
      }
    ]
  },
  {
    "id": "cinderwell-first-item-bonus",
    "name": "First Item Bonus",
    "tier": "silver",
    "category": "items",
    "description": "The first item placed on a champion grants that champion 80 health.",
    "effectHandlerId": "cinderwell.augment.first_item_bonus",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.first_item_bonus",
        "value": 80
      }
    ]
  },
  {
    "id": "cinderwell-third-item-bonus",
    "name": "Third Item Bonus",
    "tier": "gold",
    "category": "items",
    "description": "A champion holding 3 items gains 12% attack speed.",
    "effectHandlerId": "cinderwell.augment.third_item_bonus",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.third_item_bonus",
        "value": 12
      }
    ]
  },
  {
    "id": "cinderwell-support-item-echo",
    "name": "Support Item Echo",
    "tier": "gold",
    "category": "items",
    "description": "Support items heal for 20% more.",
    "effectHandlerId": "cinderwell.augment.support_item_echo",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.support_item_echo",
        "value": 20
      }
    ]
  },
  {
    "id": "cinderwell-tank-item-echo",
    "name": "Tank Item Echo",
    "tier": "gold",
    "category": "items",
    "description": "Defensive items grant 12% more shield and health value.",
    "effectHandlerId": "cinderwell.augment.tank_item_echo",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.tank_item_echo",
        "value": 12
      }
    ]
  },
  {
    "id": "cinderwell-carry-item-echo",
    "name": "Carry Item Echo",
    "tier": "gold",
    "category": "items",
    "description": "Offensive items grant 10% more damage value.",
    "effectHandlerId": "cinderwell.augment.carry_item_echo",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.carry_item_echo",
        "value": 10
      }
    ]
  },
  {
    "id": "cinderwell-emblem-health",
    "name": "Emblem Health",
    "tier": "silver",
    "category": "items",
    "description": "Champions holding an emblem gain 120 health.",
    "effectHandlerId": "cinderwell.augment.emblem_health",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.emblem_health",
        "value": 120
      }
    ]
  },
  {
    "id": "cinderwell-artifact-hunger",
    "name": "Artifact Hunger",
    "tier": "prismatic",
    "category": "items",
    "description": "Your artifact holder gains 15% damage amplification and takes 8% more damage.",
    "effectHandlerId": "cinderwell.augment.artifact_hunger",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.artifact_hunger",
        "value": 15
      }
    ]
  },
  {
    "id": "cinderwell-consumable-combat",
    "name": "Consumable Combat",
    "tier": "gold",
    "category": "items",
    "description": "The next consumable used on a champion also grants a 150 combat-start shield that round.",
    "effectHandlerId": "cinderwell.augment.consumable_combat",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.consumable_combat",
        "value": 150
      }
    ]
  },
  {
    "id": "cinderwell-loot-orb-wick",
    "name": "Loot Orb Wick",
    "tier": "gold",
    "category": "items",
    "description": "The next loot orb you open contains 1 extra component.",
    "effectHandlerId": "cinderwell.augment.loot_orb_wick",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.loot_orb_wick",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-stage-four-armory",
    "name": "Stage Four Armory",
    "tier": "prismatic",
    "category": "items",
    "description": "If taken on stage 4 or later, gain 1 completed item and 1 component.",
    "effectHandlerId": "cinderwell.augment.stage_four_armory",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "completed",
        "count": 1,
        "when": {
          "kind": "stage_gte",
          "value": 4
        }
      },
      {
        "kind": "grant_item_kind",
        "itemKind": "component",
        "count": 1,
        "when": {
          "kind": "stage_gte",
          "value": 4
        }
      }
    ]
  },
  {
    "id": "cinderwell-early-armory",
    "name": "Early Armory",
    "tier": "gold",
    "category": "items",
    "description": "If taken on stage 2, gain 2 components.",
    "effectHandlerId": "cinderwell.augment.early_armory",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "component",
        "count": 2,
        "when": {
          "kind": "stage_lte",
          "value": 2
        }
      }
    ]
  },
  {
    "id": "cinderwell-loss-armory",
    "name": "Loss Armory",
    "tier": "silver",
    "category": "items",
    "description": "If you are on a loss streak, gain 1 component.",
    "effectHandlerId": "cinderwell.augment.loss_armory",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "component",
        "count": 1,
        "when": {
          "kind": "loss_streak_gte",
          "value": 1
        }
      }
    ]
  },
  {
    "id": "cinderwell-win-armory",
    "name": "Win Armory",
    "tier": "silver",
    "category": "items",
    "description": "If you are on a win streak, gain 4 gold and a chance at a component after the next win.",
    "effectHandlerId": "cinderwell.augment.win_armory",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_gold",
        "amount": 4,
        "when": {
          "kind": "win_streak_gte",
          "value": 1
        }
      },
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.win_armory",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-anvil-gift",
    "name": "Anvil Gift",
    "tier": "silver",
    "category": "items",
    "description": "Gain 1 component. Tanks gain 10 armor.",
    "effectHandlerId": "cinderwell.augment.anvil_gift",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "component",
        "count": 1
      },
      {
        "kind": "team_stat",
        "stat": "armor",
        "amount": 10,
        "target": "tanks"
      }
    ]
  },
  {
    "id": "cinderwell-kiln-anvil-gift",
    "name": "Kiln Anvil Gift",
    "tier": "gold",
    "category": "items",
    "description": "Gain 1 completed item after you next combine a completed item.",
    "effectHandlerId": "cinderwell.augment.kiln_anvil_gift",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.kiln_anvil_gift",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-cinder-reliquary",
    "name": "Cinder Reliquary",
    "tier": "prismatic",
    "category": "items",
    "description": "Gain 1 artifact, 1 emblem, and 1 component.",
    "effectHandlerId": "cinderwell.augment.cinder_reliquary",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "grant_item_kind",
        "itemKind": "artifact",
        "count": 1
      },
      {
        "kind": "grant_item_kind",
        "itemKind": "emblem",
        "count": 1
      },
      {
        "kind": "grant_item_kind",
        "itemKind": "component",
        "count": 1
      }
    ]
  }
];
