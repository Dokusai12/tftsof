import type { SetQuestDefinition } from "./types.js";

/**
 * Original Cinderwell set quests. Track names and thresholds are labelled
 * assumptions. They are not Hyperpop, True Damage, or other reference quests.
 */
export const CINDERWELL_SET_QUESTS: readonly SetQuestDefinition[] = [
  {
    id: "cinderwell-quest-hearth-temper",
    name: "Hearth Temper",
    description: "Gain temper from combat wins. Each completed tier grants gold.",
    counterId: "hearth_temper",
    numbersStatus: "assumption",
    tiers: [
      { threshold: 3, reward: { kind: "gold", amount: 2 } },
      { threshold: 6, reward: { kind: "gold", amount: 4 } },
      { threshold: 10, reward: { kind: "gold", amount: 6 } },
    ],
  },
  {
    id: "cinderwell-quest-tide-chart",
    name: "Tide Chart",
    description: "Chart unique Tideglass champions fielded during the match.",
    counterId: "tide_chart",
    numbersStatus: "assumption",
    tiers: [
      { threshold: 2, reward: { kind: "free_rerolls", amount: 1 } },
      { threshold: 4, reward: { kind: "gold", amount: 3 } },
      { threshold: 6, reward: { kind: "experience", amount: 4 } },
    ],
  },
  {
    id: "cinderwell-quest-choir-verse",
    name: "Choir Verse",
    description: "Record unique Hearthkeepers fielded during the match.",
    counterId: "choir_verse",
    numbersStatus: "assumption",
    tiers: [
      { threshold: 2, reward: { kind: "gold", amount: 2 } },
      { threshold: 4, reward: { kind: "experience", amount: 4 } },
    ],
  },
  {
    id: "cinderwell-quest-vault-ledger",
    name: "Vault Ledger",
    description: "Accumulate interest gold across the match.",
    counterId: "vault_ledger",
    numbersStatus: "assumption",
    tiers: [
      { threshold: 5, reward: { kind: "gold", amount: 2 } },
      { threshold: 12, reward: { kind: "gold", amount: 4 } },
      { threshold: 20, reward: { kind: "free_rerolls", amount: 2 } },
    ],
  },
  {
    id: "cinderwell-quest-glassroad",
    name: "Glassroad",
    description: "Complete shared-draft picks.",
    counterId: "glassroad",
    numbersStatus: "assumption",
    tiers: [
      { threshold: 1, reward: { kind: "gold", amount: 1 } },
      { threshold: 3, reward: { kind: "free_rerolls", amount: 1 } },
      { threshold: 5, reward: { kind: "gold", amount: 4 } },
    ],
  },
];

export const CINDERWELL_UNIQUE_TRAIT_IDS: readonly string[] = [
  "cinderwell-firsthearth",
  "cinderwell-glasscrown",
  "cinderwell-hollowregent",
  "cinderwell-sunwell-oracle",
];
