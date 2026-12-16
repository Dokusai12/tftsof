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
    "Each tick, living units act in ascending instanceId order. Damage applies immediately.",
};
