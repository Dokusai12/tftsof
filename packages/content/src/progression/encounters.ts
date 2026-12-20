import type { OpeningEncounterDefinition } from "./types.js";

function encounter(
  id: string,
  name: string,
  summary: string,
  options: OpeningEncounterDefinition["options"],
): OpeningEncounterDefinition {
  return { id, name, summary, options, numbersStatus: "assumption" };
}

/**
 * Original Cinderwell opening encounters. The match rolls one encounter.
 * Each living player chooses one option through choose_encounter_option.
 * Option values are labelled assumptions. The researched reference catalogue
 * lists 25 opening encounters; this original set is smaller and is not a
 * substitute for that catalogue count.
 */
export const CINDERWELL_OPENING_ENCOUNTERS: readonly OpeningEncounterDefinition[] = [
  encounter("cinderwell-opening-kiln-gift", "Kiln Gift", "The first hearth offers a starting boon.", [
    { id: "kiln-gift-gold", label: "Take 4 gold", effect: { kind: "gold", amount: 4 } },
    { id: "kiln-gift-xp", label: "Take 4 experience", effect: { kind: "experience", amount: 4 } },
    {
      id: "kiln-gift-recruit",
      label: "Recruit a 1-cost champion",
      effect: { kind: "grant_champion", cost: 1 },
    },
  ]),
  encounter("cinderwell-opening-harbor-tithe", "Harbor Tithe", "The glass harbor collects a first tithe.", [
    { id: "harbor-tithe-gold", label: "Take 6 gold", effect: { kind: "gold", amount: 6 } },
    {
      id: "harbor-tithe-small-gold",
      label: "Take 2 gold",
      effect: { kind: "gold", amount: 2 },
    },
    { id: "harbor-tithe-xp", label: "Take 2 experience", effect: { kind: "experience", amount: 2 } },
  ]),
  encounter("cinderwell-opening-grove-pact", "Grove Pact", "The rootchoir offers a quiet bargain.", [
    {
      id: "grove-pact-recruit",
      label: "Recruit a 1-cost champion",
      effect: { kind: "grant_champion", cost: 1 },
    },
    { id: "grove-pact-gold", label: "Take 3 gold", effect: { kind: "gold", amount: 3 } },
    { id: "grove-pact-xp", label: "Take 4 experience", effect: { kind: "experience", amount: 4 } },
  ]),
  encounter("cinderwell-opening-sky-writ", "Sky Writ", "A tower scribe stamps the opening writ.", [
    { id: "sky-writ-rerolls", label: "Take 2 free rerolls", effect: { kind: "free_rerolls", amount: 2 } },
    { id: "sky-writ-gold", label: "Take 5 gold", effect: { kind: "gold", amount: 5 } },
    { id: "sky-writ-xp", label: "Take 2 experience", effect: { kind: "experience", amount: 2 } },
  ]),
  encounter("cinderwell-opening-court-favor", "Court Favor", "The hollow court extends a first favor.", [
    { id: "court-favor-gold", label: "Take 4 gold", effect: { kind: "gold", amount: 4 } },
    {
      id: "court-favor-recruit",
      label: "Recruit a 2-cost champion",
      effect: { kind: "grant_champion", cost: 2 },
    },
    { id: "court-favor-reroll", label: "Take 1 free reroll", effect: { kind: "free_rerolls", amount: 1 } },
  ]),
  encounter("cinderwell-opening-dune-cache", "Dune Cache", "A sunvein cache opens in the sand.", [
    { id: "dune-cache-gold", label: "Take 7 gold", effect: { kind: "gold", amount: 7 } },
    { id: "dune-cache-xp", label: "Take 4 experience", effect: { kind: "experience", amount: 4 } },
    {
      id: "dune-cache-recruit",
      label: "Recruit a 1-cost champion",
      effect: { kind: "grant_champion", cost: 1 },
    },
  ]),
  encounter("cinderwell-opening-rime-ledger", "Rime Ledger", "The frostkiln records the opening debt.", [
    { id: "rime-ledger-xp", label: "Take 6 experience", effect: { kind: "experience", amount: 6 } },
    { id: "rime-ledger-gold", label: "Take 3 gold", effect: { kind: "gold", amount: 3 } },
    { id: "rime-ledger-rerolls", label: "Take 2 free rerolls", effect: { kind: "free_rerolls", amount: 2 } },
  ]),
  encounter("cinderwell-opening-orchard-tithe", "Orchard Tithe", "Night orchard fruit is split among the tour.", [
    {
      id: "orchard-tithe-recruit",
      label: "Recruit a 1-cost champion",
      effect: { kind: "grant_champion", cost: 1 },
    },
    { id: "orchard-tithe-gold", label: "Take 4 gold", effect: { kind: "gold", amount: 4 } },
    { id: "orchard-tithe-xp", label: "Take 2 experience", effect: { kind: "experience", amount: 2 } },
  ]),
];
