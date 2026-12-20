import type { LabelledCombatRule } from "./rule-labels.js";

/**
 * Combined combat arena width. Partially verified as 7 columns on the
 * community arena page recorded in mechanics.md. Not restated in patch 19.2 notes.
 */
export const BOARD_COLUMNS: LabelledCombatRule<number> = {
  value: 7,
  status: "partially_verified",
  source: "docs/mechanics.md — Match and board, boardColumns reference",
  notes:
    "Community arena page: 7 columns. Official Set 19 pages opened for the freeze do not restate this.",
};

/**
 * Deployment rows per player. Partially verified as 4.
 */
export const DEPLOYMENT_ROWS_PER_PLAYER: LabelledCombatRule<number> = {
  value: 4,
  status: "partially_verified",
  source: "docs/mechanics.md — Match and board",
  notes: "Community arena page: 4 rows of 7 hexes per player.",
};

/**
 * Combined combat board rows. Partially verified as 8.
 */
export const COMBAT_BOARD_ROWS: LabelledCombatRule<number> = {
  value: 8,
  status: "partially_verified",
  source: "docs/mechanics.md — Match and board",
  notes: "Community arena page: combined combat arena is 8 rows of 7 hexes.",
};

/**
 * Star-level health multipliers relative to 1-star. Partially verified from the
 * community champion page. Rounding to integers is an assumption.
 */
export const STAR_HEALTH_MULTIPLIER_PERCENT: LabelledCombatRule<readonly number[]> =
  {
    value: [100, 180, 324],
    status: "partially_verified",
    source: "docs/mechanics.md — Star upgrades",
    notes:
      "Wiki champion page: 1.8 at 2-star, 3.24 at 3-star. Integer rounding is an assumption.",
  };

/**
 * Star-level attack-damage multipliers relative to 1-star. Partially verified.
 * Rounding to integers is an assumption.
 */
export const STAR_ATTACK_DAMAGE_MULTIPLIER_PERCENT: LabelledCombatRule<
  readonly number[]
> = {
  value: [100, 150, 225],
  status: "partially_verified",
  source: "docs/mechanics.md — Star upgrades",
  notes:
    "Wiki champion page: 1.5 at 2-star, 2.25 at 3-star. Integer rounding is an assumption.",
};

/**
 * Fixed simulation timestep. Combat results are counted in integer ticks.
 * Tick length in milliseconds is an assumption and is not a frozen rule.
 */
export const TICK_DURATION_MS: LabelledCombatRule<number> = {
  value: 50,
  status: "assumption",
  source: "No opened source stated a combat tick length",
  notes:
    "Non-reference placeholder so the loop has a fixed timestep. Not a Set 19 rule.",
};

/**
 * Hard tick cap so a fight cannot run forever. The wiki 40-second combat
 * timer is unverified and is not used as authority.
 */
export const COMBAT_TICK_CAP: LabelledCombatRule<number> = {
  value: 2_000,
  status: "assumption",
  source:
    "docs/mechanics.md — Timers: combat duration 40 seconds is unverified; assumptions list says no combat duration is adopted",
  notes:
    "Non-reference termination bound. If both sides still have living units at this tick, the result is a draw.",
};

/**
 * Historical Wave 1 placeholder 1-star stats. CombatInput now carries unit
 * stats, so the simulator uses snapshot values rather than these defaults.
 * These numbers remain labelled assumptions and are not champion balance values.
 */
export const DEFAULT_UNIT_STATS = {
  maxHealth: {
    value: 500,
    status: "assumption",
    source: "CombatInput has no health field; content champions have no combat stats",
    notes: "Placeholder 1-star health so the simulator can compute outcomes.",
  },
  attackDamage: {
    value: 50,
    status: "assumption",
    source: "CombatInput has no attack-damage field",
    notes: "Placeholder 1-star attack damage.",
  },
  armor: {
    value: 20,
    status: "assumption",
    source: "CombatInput has no armor field",
    notes: "Placeholder armor. Wiki says armor stays the same across stars; that claim is unverified.",
  },
  attackRange: {
    value: 1,
    status: "unverified",
    source: "docs/mechanics.md — Combat timing and targeting: attack range is measured in hexes",
    notes:
      "Wiki champion page states range is in hexes. Default range 1 is an assumption on top of that unverified statement.",
  },
  attackIntervalTicks: {
    value: 20,
    status: "assumption",
    source: "docs/mechanics.md — movement speed and attack windup are not documented",
    notes: "Placeholder ticks between basic attacks. Windup is not modelled.",
  },
  moveIntervalTicks: {
    value: 8,
    status: "assumption",
    source: "docs/mechanics.md — movement speed is not documented",
    notes: "Placeholder ticks between one-hex steps.",
  },
} as const satisfies Record<string, LabelledCombatRule<number>>;

/**
 * Physical damage after armor. No official Set 19 armor formula was opened.
 */
export const ARMOR_MITIGATION = {
  numerator: {
    value: 100,
    status: "assumption",
    source: "No opened Set 19 source stated the armor formula",
    notes:
      "Placeholder: mitigated = max(1, floor(raw * 100 / (100 + max(0, armor)))) when raw > 0.",
  },
  minimumDamageWhenRawPositive: {
    value: 1,
    status: "assumption",
    source: "No opened source stated a minimum damage rule",
    notes: "Placeholder floor so positive raw damage is never fully negated.",
  },
} as const satisfies Record<string, LabelledCombatRule<number>>;

/**
 * Player damage on CombatResult. The result contract requires a number, but
 * the formula is not frozen. Conflicting community formulas are recorded in
 * mechanics.md. This placeholder is not a reference rule.
 */
export const PLAYER_DAMAGE_PLACEHOLDER = {
  status: "unverified" as const,
  source:
    "docs/mechanics.md — Player damage: stage base plus surviving units is partially verified for the reference tables, but CombatInput has no stage and the NoxuTFT cost/star sentence is unresolved",
  notes:
    "Placeholder: if there is a winner, playerDamage equals the number of surviving units on the winning side. Draws yield 0. Not a frozen Cinderwell or reference formula.",
};

export const TARGETING_POLICY = {
  status: "assumption" as const,
  source:
    "docs/mechanics.md — default target selection is not documented in official Set 19 sources",
  notes:
    "Keep the current living target. Otherwise choose the closest living enemy by hex distance, then the lowest instanceId.",
};

export const UNIT_ACTION_ORDER = {
  status: "assumption" as const,
  source: "docs/mechanics.md — deterministic tie-breaks are not documented",
  notes:
    "Each tick, statuses and shields expire, overtime updates, damage-over-time ticks, projectiles advance, then living units act in ascending instanceId order. Windups resolve before new casts or attacks.",
};

/**
 * Combat-only unit stats. ChampionCombatStats on CombatInput does not carry
 * mana, magic resist, or ability power, and the shared snapshot contract is
 * unchanged. These defaults are labelled placeholders.
 */
export const DEFAULT_ABILITY_STATS = {
  maxMana: {
    value: 60,
    status: "assumption",
    source: "docs/mechanics.md — mana gain from attacks and from damage taken is not documented",
    notes: "Placeholder mana pool. maxMana 0 disables casting for that unit.",
  },
  startingMana: {
    value: 0,
    status: "assumption",
    source: "docs/mechanics.md — starting mana is not documented",
    notes: "Placeholder starting mana.",
  },
  manaPerAttack: {
    value: 10,
    status: "assumption",
    source: "docs/mechanics.md — mana gain from attacks is not documented",
    notes: "Placeholder mana granted when a basic attack is performed, unless mana-locked.",
  },
  manaPerDamageTaken: {
    value: 5,
    status: "assumption",
    source: "docs/mechanics.md — mana gain from damage taken is not documented",
    notes: "Placeholder mana granted when health damage is received, unless mana-locked.",
  },
  magicResist: {
    value: 20,
    status: "assumption",
    source: "CombatInput has no magic-resist field",
    notes: "Placeholder magic resist for magic-damage mitigation.",
  },
  abilityPower: {
    value: 40,
    status: "assumption",
    source: "CombatInput has no ability-power field",
    notes: "Placeholder ability power used by the default combat ability.",
  },
  manaLockTicks: {
    value: 16,
    status: "assumption",
    source: "No opened source stated post-cast mana lock duration",
    notes: "Placeholder ticks after a cast during which the unit cannot gain mana.",
  },
} as const satisfies Record<string, LabelledCombatRule<number>>;

export const DEFAULT_ABILITY_HANDLER_ID = {
  value: "cinderwell.combat.default_strike",
  status: "assumption" as const,
  source: "CombatInput does not carry ability handler ids",
  notes:
    "Combat-only default handler. Content abilityHandlerId values are not on CombatUnitSnapshot, so simulateCombat uses this labelled default unless config overrides it.",
};

/**
 * Magic damage after magic resist. No official Set 19 magic-resist formula was opened.
 */
export const MAGIC_RESIST_MITIGATION = {
  numerator: {
    value: 100,
    status: "assumption",
    source: "No opened Set 19 source stated the magic-resist formula",
    notes:
      "Placeholder: mitigated = max(1, floor(raw * 100 / (100 + max(0, magicResist)))) when raw > 0.",
  },
  minimumDamageWhenRawPositive: {
    value: 1,
    status: "assumption",
    source: "No opened source stated a minimum magic-damage rule",
    notes: "Placeholder floor so positive raw magic damage is never fully negated.",
  },
} as const satisfies Record<string, LabelledCombatRule<number>>;

export const PROJECTILE_TRAVEL = {
  speedHexesPerTick: {
    value: 1,
    status: "assumption",
    source: "docs/mechanics.md — projectile travel is not documented",
    notes: "Placeholder homing speed. Range-1 basic attacks remain instant melee hits.",
  },
  meleeRangeThreshold: {
    value: 1,
    status: "assumption",
    source: "No opened source stated which attacks are melee",
    notes: "Units with attackRange 1 deal instant physical damage. Longer range creates a projectile.",
  },
} as const satisfies Record<string, LabelledCombatRule<number>>;

export const ABILITY_RECURSION_LIMIT = {
  value: 8,
  status: "assumption" as const,
  source: "Combat specification requires recursion limits; no official number was opened",
  notes: "Ability effect execution cannot recurse deeper than this bound.",
};

export const NONE_ABILITY_HANDLER_ID = "none" as const;

export const CHAIN_DEFAULTS = {
  falloffPercent: {
    value: 100,
    status: "assumption" as const,
    source: "No opened source stated chain bounce falloff",
    notes: "Placeholder: each bounce keeps 100% of the previous hop damage unless the ability sets falloffPercent.",
  },
} as const;

export const RESURRECTION_DEFAULTS = {
  delayTicks: {
    value: 1,
    status: "assumption" as const,
    source: "No opened source stated resurrection delay",
    notes: "Placeholder delay before a charged self-resurrection returns a unit to the fight.",
  },
  healthPercent: {
    value: 50,
    status: "assumption" as const,
    source: "No opened source stated resurrection health",
    notes: "Placeholder restore amount as a percent of max health.",
  },
} as const;

export const TRIGGER_ORDER = {
  status: "assumption" as const,
  source: "docs/mechanics.md — death and kill trigger order is not documented",
  notes:
    "On death: queue resurrection if charges remain, run the dying unit's death handler, then the killer's kill handler. Trigger handlers are combat-only config ids.",
};

/**
 * Critical strikes. Official Set 19 crit chance and multiplier were not opened.
 * Default chance 0 keeps unconfigured fights free of crit rolls.
 */
export const CRITICAL_STRIKE = {
  defaultChancePercent: {
    value: 0,
    status: "assumption",
    source: "CombatInput has no crit-chance field; no opened Set 19 source stated base crit",
    notes: "Placeholder default. Combat-only config can set critChancePercent. Rolls use the seeded combat RNG.",
  },
  defaultDamagePercent: {
    value: 150,
    status: "assumption",
    source: "No opened Set 19 source stated the crit damage multiplier",
    notes: "Placeholder: a critical hit deals floor(raw * 150 / 100) damage before mitigation.",
  },
} as const;

/**
 * Basic-attack windup. Default 0 keeps existing instant-hit tests valid.
 * Non-zero windup delays the hit until the windup completes.
 */
export const ATTACK_WINDUP = {
  defaultTicks: {
    value: 0,
    status: "assumption",
    source: "docs/mechanics.md — attack windup is not documented",
    notes: "Placeholder. Windup 0 resolves the attack on the same tick. Non-zero windup cancels if the target dies, leaves range, or the attacker is stunned.",
  },
} as const;

/**
 * Overtime. Wiki overtime stacking is unverified for patch 19.2.
 * Start tick 0 disables overtime.
 */
export const OVERTIME = {
  defaultStartTick: {
    value: 800,
    status: "assumption",
    source: "docs/mechanics.md — overtime as a 19.2 rule is not documented; wiki stacking is unverified",
    notes: "Placeholder start. Combat-only config can move or disable it with overtimeStartTick 0.",
  },
  intervalTicks: {
    value: 20,
    status: "assumption",
    source: "TICK_DURATION_MS assumption is 50ms, so 20 ticks is one second",
    notes: "Placeholder overtime step interval.",
  },
  damagePercentPerStack: {
    value: 10,
    status: "assumption",
    source: "Wiki overtime: +10% damage each second, unverified for 19.2",
    notes: "Placeholder outgoing damage increase per overtime stack.",
  },
  attackSpeedPercentPerStack: {
    value: 10,
    status: "assumption",
    source: "Wiki overtime: +10% attack speed each second, unverified for 19.2",
    notes: "Placeholder attack-interval reduction per overtime stack.",
  },
  supportReductionPercentPerStack: {
    value: 10,
    status: "assumption",
    source: "Wiki overtime: −10% healing and shielding received, unverified for 19.2",
    notes: "Placeholder healing and shielding reduction per overtime stack.",
  },
  crowdControlReductionPercentPerStack: {
    value: 10,
    status: "assumption",
    source: "Wiki overtime: −10% crowd-control duration, unverified for 19.2",
    notes: "Placeholder stun-duration reduction per overtime stack.",
  },
  reductionCapPercent: {
    value: 70,
    status: "assumption",
    source: "Wiki overtime caps healing, shielding, and CC reductions at 70%, unverified for 19.2",
    notes: "Placeholder cap for overtime support and crowd-control reductions.",
  },
} as const;
