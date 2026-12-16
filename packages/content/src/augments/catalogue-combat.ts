import type { CinderwellAugmentCatalogueEntry } from "./types.js";

export const CINDERWELL_COMBAT_AUGMENTS: readonly CinderwellAugmentCatalogueEntry[] = [
  {
    "id": "cinderwell-front-slag-plates",
    "name": "Front Slag Plates",
    "tier": "silver",
    "category": "combat",
    "description": "Front-row allies gain 18 armor and 18 magic resist.",
    "effectHandlerId": "cinderwell.augment.front_slag_plates",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "team_stat",
        "stat": "armor",
        "amount": 18,
        "target": "front"
      },
      {
        "kind": "team_stat",
        "stat": "magicResist",
        "amount": 18,
        "target": "front"
      }
    ]
  },
  {
    "id": "cinderwell-back-wick-heat",
    "name": "Back Wick Heat",
    "tier": "silver",
    "category": "combat",
    "description": "Back-row allies gain 12 attack damage.",
    "effectHandlerId": "cinderwell.augment.back_wick_heat",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "team_stat",
        "stat": "attackDamage",
        "amount": 12,
        "target": "back"
      }
    ]
  },
  {
    "id": "cinderwell-team-temper",
    "name": "Team Temper",
    "tier": "silver",
    "category": "combat",
    "description": "Your team gains 80 health.",
    "effectHandlerId": "cinderwell.augment.team_temper",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "team_stat",
        "stat": "health",
        "amount": 80,
        "target": "team"
      }
    ]
  },
  {
    "id": "cinderwell-carry-kindling",
    "name": "Carry Kindling",
    "tier": "gold",
    "category": "combat",
    "description": "Carries gain 18% attack speed.",
    "effectHandlerId": "cinderwell.augment.carry_kindling",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "team_stat",
        "stat": "attackSpeed",
        "amount": 18,
        "target": "carries"
      }
    ]
  },
  {
    "id": "cinderwell-tank-temper",
    "name": "Tank Temper",
    "tier": "gold",
    "category": "combat",
    "description": "Tanks gain 220 health.",
    "effectHandlerId": "cinderwell.augment.tank_temper",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "team_stat",
        "stat": "health",
        "amount": 220,
        "target": "tanks"
      }
    ]
  },
  {
    "id": "cinderwell-opening-shield-kiln",
    "name": "Opening Shield Kiln",
    "tier": "silver",
    "category": "combat",
    "description": "Your team starts combat with a 120 shield.",
    "effectHandlerId": "cinderwell.augment.opening_shield_kiln",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "combat_start_shield",
        "amount": 120,
        "target": "team"
      }
    ]
  },
  {
    "id": "cinderwell-front-opening-shield",
    "name": "Front Opening Shield",
    "tier": "gold",
    "category": "combat",
    "description": "Front-row allies start combat with a 220 shield.",
    "effectHandlerId": "cinderwell.augment.front_opening_shield",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "combat_start_shield",
        "amount": 220,
        "target": "front"
      }
    ]
  },
  {
    "id": "cinderwell-back-opening-heal",
    "name": "Back Opening Heal",
    "tier": "silver",
    "category": "combat",
    "description": "Back-row allies are healed for 80 at combat start.",
    "effectHandlerId": "cinderwell.augment.back_opening_heal",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "combat_start_heal",
        "amount": 80,
        "target": "back"
      }
    ]
  },
  {
    "id": "cinderwell-first-cast-ember",
    "name": "First Cast Ember",
    "tier": "gold",
    "category": "combat",
    "description": "The first ability cast by each ally deals 18% bonus damage.",
    "effectHandlerId": "cinderwell.augment.first_cast_ember",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "first_cast_bonus",
        "amount": 18
      }
    ]
  },
  {
    "id": "cinderwell-overtime-quench",
    "name": "Overtime Quench",
    "tier": "gold",
    "category": "combat",
    "description": "Your team takes 20% less overtime damage amplification.",
    "effectHandlerId": "cinderwell.augment.overtime_quench",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "overtime_resist",
        "percent": 20
      }
    ]
  },
  {
    "id": "cinderwell-mana-wick",
    "name": "Mana Wick",
    "tier": "silver",
    "category": "combat",
    "description": "Your team starts combat with 15 extra mana.",
    "effectHandlerId": "cinderwell.augment.mana_wick",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "team_stat",
        "stat": "startingMana",
        "amount": 15,
        "target": "team"
      }
    ]
  },
  {
    "id": "cinderwell-crit-kindling",
    "name": "Crit Kindling",
    "tier": "gold",
    "category": "combat",
    "description": "Your team gains 15% critical strike chance.",
    "effectHandlerId": "cinderwell.augment.crit_kindling",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "team_stat",
        "stat": "critChance",
        "amount": 15,
        "target": "team"
      }
    ]
  },
  {
    "id": "cinderwell-omnivamp-hearth",
    "name": "Omnivamp Hearth",
    "tier": "gold",
    "category": "combat",
    "description": "Your team gains 12% omnivamp.",
    "effectHandlerId": "cinderwell.augment.omnivamp_hearth",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "team_stat",
        "stat": "omnivamp",
        "amount": 12,
        "target": "team"
      }
    ]
  },
  {
    "id": "cinderwell-damage-temper",
    "name": "Damage Temper",
    "tier": "prismatic",
    "category": "combat",
    "description": "Your team gains 12% damage amplification.",
    "effectHandlerId": "cinderwell.augment.damage_temper",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "team_stat",
        "stat": "damageAmp",
        "amount": 12,
        "target": "team"
      }
    ]
  },
  {
    "id": "cinderwell-ability-temper",
    "name": "Ability Temper",
    "tier": "gold",
    "category": "combat",
    "description": "Your team gains 20 ability power.",
    "effectHandlerId": "cinderwell.augment.ability_temper",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "team_stat",
        "stat": "abilityPower",
        "amount": 20,
        "target": "team"
      }
    ]
  },
  {
    "id": "cinderwell-attack-temper",
    "name": "Attack Temper",
    "tier": "gold",
    "category": "combat",
    "description": "Your team gains 15 attack damage.",
    "effectHandlerId": "cinderwell.augment.attack_temper",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "team_stat",
        "stat": "attackDamage",
        "amount": 15,
        "target": "team"
      }
    ]
  },
  {
    "id": "cinderwell-resist-temper",
    "name": "Resist Temper",
    "tier": "silver",
    "category": "combat",
    "description": "Your team gains 12 armor and 12 magic resist.",
    "effectHandlerId": "cinderwell.augment.resist_temper",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "team_stat",
        "stat": "armor",
        "amount": 12,
        "target": "team"
      },
      {
        "kind": "team_stat",
        "stat": "magicResist",
        "amount": 12,
        "target": "team"
      }
    ]
  },
  {
    "id": "cinderwell-speed-temper",
    "name": "Speed Temper",
    "tier": "silver",
    "category": "combat",
    "description": "Your team gains 10% attack speed.",
    "effectHandlerId": "cinderwell.augment.speed_temper",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "team_stat",
        "stat": "attackSpeed",
        "amount": 10,
        "target": "team"
      }
    ]
  },
  {
    "id": "cinderwell-summon-temper",
    "name": "Summon Temper",
    "tier": "gold",
    "category": "combat",
    "description": "Summons gain 250 health and 20 attack damage.",
    "effectHandlerId": "cinderwell.augment.summon_temper",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "team_stat",
        "stat": "health",
        "amount": 250,
        "target": "summons"
      },
      {
        "kind": "team_stat",
        "stat": "attackDamage",
        "amount": 20,
        "target": "summons"
      }
    ]
  },
  {
    "id": "cinderwell-lone-front-plate",
    "name": "Lone Front Plate",
    "tier": "gold",
    "category": "combat",
    "description": "If only one ally starts in the front two rows, that ally gains 400 health and 30 armor.",
    "effectHandlerId": "cinderwell.augment.lone_front_plate",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.lone_front_plate",
        "value": 400
      }
    ]
  },
  {
    "id": "cinderwell-paired-back-wicks",
    "name": "Paired Back Wicks",
    "tier": "gold",
    "category": "combat",
    "description": "If exactly two allies start in the back row, they gain 25 attack damage.",
    "effectHandlerId": "cinderwell.augment.paired_back_wicks",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.paired_back_wicks",
        "value": 25
      }
    ]
  },
  {
    "id": "cinderwell-corner-hex-ward",
    "name": "Corner Hex Ward",
    "tier": "silver",
    "category": "combat",
    "description": "Allies starting on a corner hex gain 150 health.",
    "effectHandlerId": "cinderwell.augment.corner_hex_ward",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.corner_hex_ward",
        "value": 150
      }
    ]
  },
  {
    "id": "cinderwell-center-hex-spark",
    "name": "Center Hex Spark",
    "tier": "silver",
    "category": "combat",
    "description": "The ally closest to board center gains 20 ability power.",
    "effectHandlerId": "cinderwell.augment.center_hex_spark",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.center_hex_spark",
        "value": 20
      }
    ]
  },
  {
    "id": "cinderwell-lowest-health-aegis",
    "name": "Lowest Health Aegis",
    "tier": "gold",
    "category": "combat",
    "description": "The ally with the lowest health at combat start gains a 300 shield.",
    "effectHandlerId": "cinderwell.augment.lowest_health_aegis",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.lowest_health_aegis",
        "value": 300
      }
    ]
  },
  {
    "id": "cinderwell-highest-damage-brand",
    "name": "Highest Damage Brand",
    "tier": "gold",
    "category": "combat",
    "description": "The ally with the highest attack damage brands their first target, causing later allied hits to deal 8% more damage.",
    "effectHandlerId": "cinderwell.augment.highest_damage_brand",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.highest_damage_brand",
        "value": 8
      }
    ]
  },
  {
    "id": "cinderwell-first-death-rally",
    "name": "First Death Rally",
    "tier": "gold",
    "category": "combat",
    "description": "The first time an ally dies, remaining allies gain 20% attack speed.",
    "effectHandlerId": "cinderwell.augment.first_death_rally",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.first_death_rally",
        "value": 20
      }
    ]
  },
  {
    "id": "cinderwell-first-kill-heat",
    "name": "First Kill Heat",
    "tier": "silver",
    "category": "combat",
    "description": "The first allied takedown grants the killer 25% attack speed for the rest of combat.",
    "effectHandlerId": "cinderwell.augment.first_kill_heat",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.first_kill_heat",
        "value": 25
      }
    ]
  },
  {
    "id": "cinderwell-execute-wick",
    "name": "Execute Wick",
    "tier": "prismatic",
    "category": "combat",
    "description": "Allies deal 20% more damage to enemies below 35% health.",
    "effectHandlerId": "cinderwell.augment.execute_wick",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.execute_wick",
        "value": 20
      }
    ]
  },
  {
    "id": "cinderwell-healthy-prey",
    "name": "Healthy Prey",
    "tier": "gold",
    "category": "combat",
    "description": "Allies deal 12% more damage to enemies above 70% health.",
    "effectHandlerId": "cinderwell.augment.healthy_prey",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.healthy_prey",
        "value": 12
      }
    ]
  },
  {
    "id": "cinderwell-isolated-glare",
    "name": "Isolated Glare",
    "tier": "gold",
    "category": "combat",
    "description": "Enemies with no adjacent ally take 15% more damage.",
    "effectHandlerId": "cinderwell.augment.isolated_glare",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.isolated_glare",
        "value": 15
      }
    ]
  },
  {
    "id": "cinderwell-cluster-slag",
    "name": "Cluster Slag",
    "tier": "gold",
    "category": "combat",
    "description": "Abilities that hit at least 3 enemies deal 18% more damage.",
    "effectHandlerId": "cinderwell.augment.cluster_slag",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.cluster_slag",
        "value": 18
      }
    ]
  },
  {
    "id": "cinderwell-adjacent-guard",
    "name": "Adjacent Guard",
    "tier": "silver",
    "category": "combat",
    "description": "Allies take 8% less damage for each adjacent ally, up to 24%.",
    "effectHandlerId": "cinderwell.augment.adjacent_guard",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.adjacent_guard",
        "value": 8
      }
    ]
  },
  {
    "id": "cinderwell-no-adjacent-fury",
    "name": "No Adjacent Fury",
    "tier": "silver",
    "category": "combat",
    "description": "Allies with no adjacent ally gain 18% attack speed.",
    "effectHandlerId": "cinderwell.augment.no_adjacent_fury",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.no_adjacent_fury",
        "value": 18
      }
    ]
  },
  {
    "id": "cinderwell-mana-on-hit",
    "name": "Mana On Hit",
    "tier": "gold",
    "category": "combat",
    "description": "Allied attacks grant 4 extra mana.",
    "effectHandlerId": "cinderwell.augment.mana_on_hit",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.mana_on_hit",
        "value": 4
      }
    ]
  },
  {
    "id": "cinderwell-mana-on-struck",
    "name": "Mana On Struck",
    "tier": "silver",
    "category": "combat",
    "description": "Allies gain 3 extra mana when struck by an attack.",
    "effectHandlerId": "cinderwell.augment.mana_on_struck",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.mana_on_struck",
        "value": 3
      }
    ]
  },
  {
    "id": "cinderwell-start-of-combat-burn",
    "name": "Start Of Combat Burn",
    "tier": "gold",
    "category": "combat",
    "description": "After 4 seconds, enemies take magic damage equal to 8% of their max health.",
    "effectHandlerId": "cinderwell.augment.start_of_combat_burn",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.start_combat_burn",
        "value": 8
      }
    ]
  },
  {
    "id": "cinderwell-late-combat-surge",
    "name": "Late Combat Surge",
    "tier": "prismatic",
    "category": "combat",
    "description": "After 12 seconds, allies gain 30% attack speed and 20 ability power.",
    "effectHandlerId": "cinderwell.augment.late_combat_surge",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.late_combat_surge",
        "value": 12
      }
    ]
  },
  {
    "id": "cinderwell-shield-break-spark",
    "name": "Shield Break Spark",
    "tier": "gold",
    "category": "combat",
    "description": "When an allied shield breaks, nearby enemies take 140 magic damage.",
    "effectHandlerId": "cinderwell.augment.shield_break_spark",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.shield_break_spark",
        "value": 140
      }
    ]
  },
  {
    "id": "cinderwell-heal-overflow-plate",
    "name": "Heal Overflow Plate",
    "tier": "silver",
    "category": "combat",
    "description": "Healing above max health becomes a shield, up to 180.",
    "effectHandlerId": "cinderwell.augment.heal_overflow_plate",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.heal_overflow_plate",
        "value": 180
      }
    ]
  },
  {
    "id": "cinderwell-crit-brand",
    "name": "Crit Brand",
    "tier": "gold",
    "category": "combat",
    "description": "Critical strikes reduce the target's armor by 8 for 3 seconds.",
    "effectHandlerId": "cinderwell.augment.crit_brand",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.crit_brand",
        "value": 8
      }
    ]
  },
  {
    "id": "cinderwell-spell-brand",
    "name": "Spell Brand",
    "tier": "gold",
    "category": "combat",
    "description": "Ability damage reduces the target's magic resist by 8 for 3 seconds.",
    "effectHandlerId": "cinderwell.augment.spell_brand",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.spell_brand",
        "value": 8
      }
    ]
  },
  {
    "id": "cinderwell-dash-aftertaste",
    "name": "Dash Aftertaste",
    "tier": "silver",
    "category": "combat",
    "description": "After an ally dashes, their next attack deals 80 bonus physical damage.",
    "effectHandlerId": "cinderwell.augment.dash_aftertaste",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.dash_aftertaste",
        "value": 80
      }
    ]
  },
  {
    "id": "cinderwell-root-reprisal",
    "name": "Root Reprisal",
    "tier": "gold",
    "category": "combat",
    "description": "When an ally is rooted or stunned, they gain a 160 shield.",
    "effectHandlerId": "cinderwell.augment.root_reprisal",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.root_reprisal",
        "value": 160
      }
    ]
  },
  {
    "id": "cinderwell-cleanse-wick",
    "name": "Cleanse Wick",
    "tier": "prismatic",
    "category": "combat",
    "description": "The first crowd-control effect on each ally is shortened by 40%.",
    "effectHandlerId": "cinderwell.augment.cleanse_wick",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.cleanse_wick",
        "value": 40
      }
    ]
  },
  {
    "id": "cinderwell-taunt-bellows",
    "name": "Taunt Bellows",
    "tier": "silver",
    "category": "combat",
    "description": "Front-row tanks taunt adjacent enemies for 1.5 seconds at combat start.",
    "effectHandlerId": "cinderwell.augment.taunt_bellows",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.taunt_bellows",
        "value": 15
      }
    ]
  },
  {
    "id": "cinderwell-backline-step",
    "name": "Backline Step",
    "tier": "gold",
    "category": "combat",
    "description": "The back-row ally closest to an enemy dashes one hex away at combat start.",
    "effectHandlerId": "cinderwell.augment.backline_step",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.backline_step",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-frontline-advance",
    "name": "Frontline Advance",
    "tier": "silver",
    "category": "combat",
    "description": "Front-row allies gain 1 extra hex of starting movement on their first step.",
    "effectHandlerId": "cinderwell.augment.frontline_advance",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.frontline_advance",
        "value": 1
      }
    ]
  },
  {
    "id": "cinderwell-projectile-temper",
    "name": "Projectile Temper",
    "tier": "gold",
    "category": "combat",
    "description": "Allied projectiles deal 10% more damage.",
    "effectHandlerId": "cinderwell.augment.projectile_temper",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.projectile_temper",
        "value": 10
      }
    ]
  },
  {
    "id": "cinderwell-melee-temper",
    "name": "Melee Temper",
    "tier": "gold",
    "category": "combat",
    "description": "Melee allies gain 18 attack damage.",
    "effectHandlerId": "cinderwell.augment.melee_temper",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.melee_temper",
        "value": 18
      }
    ]
  },
  {
    "id": "cinderwell-ranged-temper",
    "name": "Ranged Temper",
    "tier": "gold",
    "category": "combat",
    "description": "Ranged allies gain 12% attack speed.",
    "effectHandlerId": "cinderwell.augment.ranged_temper",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.ranged_temper",
        "value": 12
      }
    ]
  },
  {
    "id": "cinderwell-star-three-temper",
    "name": "Star Three Temper",
    "tier": "prismatic",
    "category": "combat",
    "description": "3-star allies gain 18% damage amplification.",
    "effectHandlerId": "cinderwell.augment.star_three_temper",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.star_three_temper",
        "value": 18
      }
    ]
  },
  {
    "id": "cinderwell-one-cost-temper",
    "name": "One Cost Temper",
    "tier": "silver",
    "category": "combat",
    "description": "1-cost allies gain 15% attack speed and 80 health.",
    "effectHandlerId": "cinderwell.augment.one_cost_temper",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.one_cost_temper",
        "value": 15
      }
    ]
  },
  {
    "id": "cinderwell-five-cost-temper",
    "name": "Five Cost Temper",
    "tier": "gold",
    "category": "combat",
    "description": "5-cost and 7-cost allies gain 200 health and 15 ability power.",
    "effectHandlerId": "cinderwell.augment.five_cost_temper",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.five_cost_temper",
        "value": 200
      }
    ]
  },
  {
    "id": "cinderwell-trait-dense-temper",
    "name": "Trait Dense Temper",
    "tier": "gold",
    "category": "combat",
    "description": "Allies with at least 3 active traits gain 12% damage amplification.",
    "effectHandlerId": "cinderwell.augment.trait_dense_temper",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.trait_dense_temper",
        "value": 12
      }
    ]
  },
  {
    "id": "cinderwell-trait-sparse-temper",
    "name": "Trait Sparse Temper",
    "tier": "silver",
    "category": "combat",
    "description": "Allies with only one trait gain 180 health.",
    "effectHandlerId": "cinderwell.augment.trait_sparse_temper",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.trait_sparse_temper",
        "value": 180
      }
    ]
  },
  {
    "id": "cinderwell-itemless-fury",
    "name": "Itemless Fury",
    "tier": "gold",
    "category": "combat",
    "description": "Allies holding no items gain 25 attack damage and 20 ability power.",
    "effectHandlerId": "cinderwell.augment.itemless_fury",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.itemless_fury",
        "value": 25
      }
    ]
  },
  {
    "id": "cinderwell-fully-kitted",
    "name": "Fully Kitted",
    "tier": "gold",
    "category": "combat",
    "description": "Allies holding 3 items gain 15% attack speed and 15 armor.",
    "effectHandlerId": "cinderwell.augment.fully_kitted",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.fully_kitted",
        "value": 15
      }
    ]
  },
  {
    "id": "cinderwell-first-row-burn",
    "name": "First Row Burn",
    "tier": "silver",
    "category": "combat",
    "description": "Enemies starting in their front row take 90 magic damage at combat start.",
    "effectHandlerId": "cinderwell.augment.first_row_burn",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.first_row_burn",
        "value": 90
      }
    ]
  },
  {
    "id": "cinderwell-last-row-hex",
    "name": "Last Row Hex",
    "tier": "gold",
    "category": "combat",
    "description": "The farthest enemy is stunned for 1.25 seconds at combat start.",
    "effectHandlerId": "cinderwell.augment.last_row_hex",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.last_row_hex",
        "value": 125
      }
    ]
  },
  {
    "id": "cinderwell-mirror-hex-strike",
    "name": "Mirror Hex Strike",
    "tier": "gold",
    "category": "combat",
    "description": "Each ally deals 70 magic damage to the enemy on the mirrored hex, if occupied.",
    "effectHandlerId": "cinderwell.augment.mirror_hex_strike",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.mirror_hex_strike",
        "value": 70
      }
    ]
  },
  {
    "id": "cinderwell-overflow-board-heat",
    "name": "Overflow Board Heat",
    "tier": "prismatic",
    "category": "combat",
    "description": "If you deployed more units than your level, extra units still fight and your team gains 10% damage amplification.",
    "effectHandlerId": "cinderwell.augment.overflow_board_heat",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.overflow_board_heat",
        "value": 10
      },
      {
        "kind": "extra_board_slot",
        "amount": 1
      }
    ]
  },
  {
    "id": "cinderwell-bench-spectator",
    "name": "Bench Spectator",
    "tier": "gold",
    "category": "combat",
    "description": "The leftmost bench champion grants the board 8 armor and 8 magic resist.",
    "effectHandlerId": "cinderwell.augment.bench_spectator",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.bench_spectator",
        "value": 8
      }
    ]
  },
  {
    "id": "cinderwell-win-streak-temper",
    "name": "Win Streak Temper",
    "tier": "gold",
    "category": "combat",
    "description": "While on a win streak of 3 or more, your team gains 12% attack speed.",
    "effectHandlerId": "cinderwell.augment.win_streak_temper",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.win_streak_temper",
        "value": 12
      }
    ]
  },
  {
    "id": "cinderwell-loss-streak-temper",
    "name": "Loss Streak Temper",
    "tier": "gold",
    "category": "combat",
    "description": "While on a loss streak of 3 or more, your team gains 180 health.",
    "effectHandlerId": "cinderwell.augment.loss_streak_temper",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.loss_streak_temper",
        "value": 180
      }
    ]
  },
  {
    "id": "cinderwell-low-health-team",
    "name": "Low Health Team",
    "tier": "prismatic",
    "category": "combat",
    "description": "If you have 40 or less player health, your team gains 20% damage amplification.",
    "effectHandlerId": "cinderwell.augment.low_health_team",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.low_health_team",
        "value": 20
      }
    ]
  },
  {
    "id": "cinderwell-high-health-team",
    "name": "High Health Team",
    "tier": "silver",
    "category": "combat",
    "description": "If you have 80 or more player health, your team gains 100 health.",
    "effectHandlerId": "cinderwell.augment.high_health_team",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "team_stat",
        "stat": "health",
        "amount": 100,
        "target": "team",
        "when": {
          "kind": "health_gte",
          "value": 80
        }
      }
    ]
  },
  {
    "id": "cinderwell-player-damage-soften",
    "name": "Player Damage Soften",
    "tier": "gold",
    "category": "combat",
    "description": "You take 2 less player damage after a lost combat, to a minimum of 1.",
    "effectHandlerId": "cinderwell.augment.player_damage_soften",
    "changesMatchRules": true,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "player_damage_delta",
        "amount": -2
      }
    ]
  },
  {
    "id": "cinderwell-player-damage-spike",
    "name": "Player Damage Spike",
    "tier": "gold",
    "category": "combat",
    "description": "Your surviving champions deal 1 extra player damage after a won combat.",
    "effectHandlerId": "cinderwell.augment.player_damage_spike",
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
    "id": "cinderwell-overtime-heal-cut-resist",
    "name": "Overtime Heal Cut Resist",
    "tier": "silver",
    "category": "combat",
    "description": "Your team's healing is reduced 10% less by overtime.",
    "effectHandlerId": "cinderwell.augment.overtime_heal_cut_resist",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "overtime_resist",
        "percent": 10
      }
    ]
  },
  {
    "id": "cinderwell-true-damage-wick",
    "name": "True Damage Wick",
    "tier": "prismatic",
    "category": "combat",
    "description": "8% of allied damage is converted to true damage.",
    "effectHandlerId": "cinderwell.augment.true_damage_wick",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.true_damage_wick",
        "value": 8
      }
    ]
  },
  {
    "id": "cinderwell-physical-split",
    "name": "Physical Split",
    "tier": "gold",
    "category": "combat",
    "description": "Ability damage from carries is split evenly into physical and magic damage.",
    "effectHandlerId": "cinderwell.augment.physical_split",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.physical_split",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-magic-split",
    "name": "Magic Split",
    "tier": "gold",
    "category": "combat",
    "description": "Attack damage from casters is split evenly into physical and magic damage.",
    "effectHandlerId": "cinderwell.augment.magic_split",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.magic_split",
        "value": true
      }
    ]
  },
  {
    "id": "cinderwell-chain-spark",
    "name": "Chain Spark",
    "tier": "gold",
    "category": "combat",
    "description": "Every fourth allied attack chains 90 magic damage to a nearby enemy.",
    "effectHandlerId": "cinderwell.augment.chain_spark",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.chain_spark",
        "value": 90
      }
    ]
  },
  {
    "id": "cinderwell-every-third-cast",
    "name": "Every Third Cast",
    "tier": "prismatic",
    "category": "combat",
    "description": "Every third allied ability cast repeats at 40% effectiveness.",
    "effectHandlerId": "cinderwell.augment.every_third_cast",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.every_third_cast",
        "value": 40
      }
    ]
  },
  {
    "id": "cinderwell-death-spark",
    "name": "Death Spark",
    "tier": "silver",
    "category": "combat",
    "description": "When an ally dies, the nearest enemy takes 160 magic damage.",
    "effectHandlerId": "cinderwell.augment.death_spark",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.death_spark",
        "value": 160
      }
    ]
  },
  {
    "id": "cinderwell-death-heal",
    "name": "Death Heal",
    "tier": "gold",
    "category": "combat",
    "description": "When an ally dies, the lowest-health remaining ally is healed for 220.",
    "effectHandlerId": "cinderwell.augment.death_heal",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.death_heal",
        "value": 220
      }
    ]
  },
  {
    "id": "cinderwell-kill-shield",
    "name": "Kill Shield",
    "tier": "silver",
    "category": "combat",
    "description": "Takedowns grant the killer a 140 shield.",
    "effectHandlerId": "cinderwell.augment.kill_shield",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.kill_shield",
        "value": 140
      }
    ]
  },
  {
    "id": "cinderwell-assist-heal",
    "name": "Assist Heal",
    "tier": "silver",
    "category": "combat",
    "description": "Allies who damaged a dying enemy are healed for 60.",
    "effectHandlerId": "cinderwell.augment.assist_heal",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.assist_heal",
        "value": 60
      }
    ]
  },
  {
    "id": "cinderwell-opening-true-bolt",
    "name": "Opening True Bolt",
    "tier": "gold",
    "category": "combat",
    "description": "At combat start, a bolt deals 180 true damage to the highest-health enemy.",
    "effectHandlerId": "cinderwell.augment.opening_true_bolt",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.opening_true_bolt",
        "value": 180
      }
    ]
  },
  {
    "id": "cinderwell-delayed-front-quake",
    "name": "Delayed Front Quake",
    "tier": "gold",
    "category": "combat",
    "description": "After 6 seconds, enemies adjacent to your front row take 200 physical damage.",
    "effectHandlerId": "cinderwell.augment.delayed_front_quake",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.delayed_front_quake",
        "value": 200
      }
    ]
  },
  {
    "id": "cinderwell-hex-mine",
    "name": "Hex Mine",
    "tier": "prismatic",
    "category": "combat",
    "description": "The center hex of the enemy half becomes a mine that detonates for 280 magic damage when stepped on.",
    "effectHandlerId": "cinderwell.augment.hex_mine",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.hex_mine",
        "value": 280
      }
    ]
  },
  {
    "id": "cinderwell-mirror-shield",
    "name": "Mirror Shield",
    "tier": "gold",
    "category": "combat",
    "description": "The first time an ally drops below 40% health, they gain a 260 shield.",
    "effectHandlerId": "cinderwell.augment.mirror_shield",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.mirror_shield",
        "value": 260
      }
    ]
  },
  {
    "id": "cinderwell-revive-wick",
    "name": "Revive Wick",
    "tier": "prismatic",
    "category": "combat",
    "description": "The first ally to die revives after 3 seconds with 40% health, once per combat.",
    "effectHandlerId": "cinderwell.augment.revive_wick",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.revive_wick",
        "value": 40
      }
    ]
  },
  {
    "id": "cinderwell-untargetable-opening",
    "name": "Untargetable Opening",
    "tier": "gold",
    "category": "combat",
    "description": "The lowest-health ally is untargetable for 2 seconds at combat start.",
    "effectHandlerId": "cinderwell.augment.untargetable_opening",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.untargetable_opening",
        "value": 20
      }
    ]
  },
  {
    "id": "cinderwell-carry-guard",
    "name": "Carry Guard",
    "tier": "gold",
    "category": "combat",
    "description": "The ally with the most items takes 12% less damage.",
    "effectHandlerId": "cinderwell.augment.carry_guard",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.carry_guard",
        "value": 12
      }
    ]
  },
  {
    "id": "cinderwell-tank-opening-slam",
    "name": "Tank Opening Slam",
    "tier": "silver",
    "category": "combat",
    "description": "Tanks deal 120 physical damage to adjacent enemies at combat start.",
    "effectHandlerId": "cinderwell.augment.tank_opening_slam",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.tank_opening_slam",
        "value": 120
      }
    ]
  },
  {
    "id": "cinderwell-support-opening-mend",
    "name": "Support Opening Mend",
    "tier": "silver",
    "category": "combat",
    "description": "Supports heal the lowest-health ally for 140 at combat start.",
    "effectHandlerId": "cinderwell.augment.support_opening_mend",
    "changesMatchRules": false,
    "implementation": "implemented",
    "effects": [
      {
        "kind": "rule_flag",
        "ruleId": "cinderwell.rule.support_opening_mend",
        "value": 140
      }
    ]
  }
];
