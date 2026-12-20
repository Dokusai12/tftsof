import type { UnlockQuestDefinition } from "./types.js";

function unlock(
  championId: string,
  name: string,
  description: string,
  condition: UnlockQuestDefinition["condition"],
): UnlockQuestDefinition {
  return {
    championId,
    name,
    description,
    condition,
    numbersStatus: "assumption",
  };
}

/**
 * Original unlock quests for the 32 unlockable Cinderwell champions.
 * Condition shapes follow the researched idea that unlock rules differ by
 * champion. Names, text, and every threshold below are original labelled
 * assumptions. They are not Set 19 champion unlocks.
 */
export const CINDERWELL_UNLOCK_QUESTS: readonly UnlockQuestDefinition[] = [
  unlock(
    "cinderwell-tidehook",
    "Harbor Chain",
    "Field two unique Tideglass champions.",
    { kind: "unique_champions_with_any_trait", traitIds: ["cinderwell-tideglass"], count: 2 },
  ),
  unlock(
    "cinderwell-veilscrivener",
    "Ink Ledger",
    "Reroll the shop three times during a single planning phase.",
    { kind: "rerolls_in_planning", count: 3 },
  ),
  unlock(
    "cinderwell-reefbinder",
    "Salt Knot",
    "Field a 2-star Tideglass champion.",
    { kind: "field_star", minStar: 2, traitId: "cinderwell-tideglass" },
  ),
  unlock(
    "cinderwell-loommarshal",
    "Tower Cadence",
    "Win two player combats in a row.",
    { kind: "win_streak", length: 2 },
  ),
  unlock(
    "cinderwell-heatmirage",
    "Dune Chorus",
    "Field three unique Sunvein champions.",
    { kind: "unique_champions_with_any_trait", traitIds: ["cinderwell-sunvein"], count: 3 },
  ),
  unlock(
    "cinderwell-moonlace",
    "Orchard Stitch",
    "Field a 2-star Hearthkeeper.",
    { kind: "field_star", minStar: 2, traitId: "cinderwell-hearthkeeper" },
  ),
  unlock(
    "cinderwell-vaultkiln",
    "Door Census",
    "Reach level 6 and field two unique Kilnborn champions.",
    {
      kind: "all",
      conditions: [
        { kind: "reach_level", level: 6 },
        { kind: "unique_champions_with_any_trait", traitIds: ["cinderwell-kilnborn"], count: 2 },
      ],
    },
  ),
  unlock(
    "cinderwell-harborcrown",
    "Tide Toll",
    "Deal 20 player damage while fielding a Tideglass champion.",
    {
      kind: "player_damage_while_fielding_trait",
      damage: 20,
      traitId: "cinderwell-tideglass",
    },
  ),
  unlock(
    "cinderwell-groveheart",
    "Grove Census",
    "Field four unique Rootchoir or Hearthkeeper champions.",
    {
      kind: "unique_champions_with_any_trait",
      traitIds: ["cinderwell-rootchoir", "cinderwell-hearthkeeper"],
      count: 4,
    },
  ),
  unlock(
    "cinderwell-stormpage",
    "Sky Folio",
    "Reach level 6 and field three unique Skyloom champions.",
    {
      kind: "all",
      conditions: [
        { kind: "reach_level", level: 6 },
        { kind: "unique_champions_with_any_trait", traitIds: ["cinderwell-skyloom"], count: 3 },
      ],
    },
  ),
  unlock(
    "cinderwell-maskrunner",
    "Court Debt",
    "Lose three combats in a row at level 6 or higher.",
    { kind: "loss_streak_at_level", length: 3, level: 6 },
  ),
  unlock(
    "cinderwell-frostmarshal",
    "Rime Muster",
    "Reach level 6 and field three unique Frostkiln or Warden champions.",
    {
      kind: "all",
      conditions: [
        { kind: "reach_level", level: 6 },
        {
          kind: "unique_champions_with_any_trait",
          traitIds: ["cinderwell-frostkiln", "cinderwell-warden"],
          count: 3,
        },
      ],
    },
  ),
  unlock(
    "cinderwell-nightregent",
    "Orchard Rank",
    "Reach level 6 and field 5 unique star levels of Nightorchard or Anvilkin.",
    {
      kind: "all",
      conditions: [
        { kind: "reach_level", level: 6 },
        {
          kind: "unique_star_levels_with_any_trait",
          traitIds: ["cinderwell-nightorchard", "cinderwell-anvilkin"],
          count: 5,
        },
      ],
    },
  ),
  unlock(
    "cinderwell-prismkiln",
    "Split Temper",
    "Field a 2-star Prismthread champion.",
    { kind: "field_star", minStar: 2, traitId: "cinderwell-prismthread" },
  ),
  unlock(
    "cinderwell-skywell",
    "Updraft Well",
    "Field three unique Skyloom or Wellward champions.",
    {
      kind: "unique_champions_with_any_trait",
      traitIds: ["cinderwell-skyloom", "cinderwell-wellward"],
      count: 3,
    },
  ),
  unlock(
    "cinderwell-sunwarden",
    "Noon Reserve",
    "Hold 30 or more gold at the end of combat at level 6 or higher.",
    { kind: "gold_at_end_of_combat", gold: 30, minLevel: 6 },
  ),
  unlock(
    "cinderwell-kilnsovereign",
    "Hearth Muster",
    "Reach level 7 and field four unique Kilnborn champions.",
    {
      kind: "all",
      conditions: [
        { kind: "reach_level", level: 7 },
        { kind: "unique_champions_with_any_trait", traitIds: ["cinderwell-kilnborn"], count: 4 },
      ],
    },
  ),
  unlock(
    "cinderwell-tideoracle",
    "Undertow Interest",
    "Earn 15 interest while fielding a Tideglass champion.",
    {
      kind: "interest_while_fielding_trait",
      interest: 15,
      traitId: "cinderwell-tideglass",
    },
  ),
  unlock(
    "cinderwell-rootmother",
    "Choirbloom Pact",
    "Reach level 7 and field a 2-star Rootchoir Hearthkeeper.",
    {
      kind: "all",
      conditions: [
        { kind: "reach_level", level: 7 },
        { kind: "field_star", minStar: 2, traitId: "cinderwell-hearthkeeper" },
        { kind: "unique_champions_with_any_trait", traitIds: ["cinderwell-rootchoir"], count: 1 },
      ],
    },
  ),
  unlock(
    "cinderwell-skyarchitect",
    "Lattice Rank",
    "Reach level 7 and field 6 unique star levels of Skyloom or Hexbinder.",
    {
      kind: "all",
      conditions: [
        { kind: "reach_level", level: 7 },
        {
          kind: "unique_star_levels_with_any_trait",
          traitIds: ["cinderwell-skyloom", "cinderwell-hexbinder"],
          count: 6,
        },
      ],
    },
  ),
  unlock(
    "cinderwell-hollowduke",
    "Court Roll",
    "Reach level 7 and field four unique Hollowcourt champions.",
    {
      kind: "all",
      conditions: [
        { kind: "reach_level", level: 7 },
        { kind: "unique_champions_with_any_trait", traitIds: ["cinderwell-hollowcourt"], count: 4 },
      ],
    },
  ),
  unlock(
    "cinderwell-sunmarshal",
    "Zenith Rank",
    "Reach level 7 and field 5 unique star levels of Sunvein or Longshot.",
    {
      kind: "all",
      conditions: [
        { kind: "reach_level", level: 7 },
        {
          kind: "unique_star_levels_with_any_trait",
          traitIds: ["cinderwell-sunvein", "cinderwell-longshot"],
          count: 5,
        },
      ],
    },
  ),
  unlock(
    "cinderwell-frostqueen",
    "Winter Line",
    "Reach level 7 with at most one champion in the two front deployment rows.",
    { kind: "front_row_champion_count", maxCount: 1, minLevel: 7 },
  ),
  unlock(
    "cinderwell-nightmatron",
    "Orchard Watch",
    "Reach level 8 and field four unique Nightorchard champions.",
    {
      kind: "all",
      conditions: [
        { kind: "reach_level", level: 8 },
        { kind: "unique_champions_with_any_trait", traitIds: ["cinderwell-nightorchard"], count: 4 },
      ],
    },
  ),
  unlock(
    "cinderwell-anvilcrown",
    "Crown Census",
    "Reach level 8 with nine or more non-unique traits active on the board.",
    { kind: "unique_non_unique_traits", count: 9, minLevel: 8 },
  ),
  unlock(
    "cinderwell-veinlord",
    "Court Toll",
    "Reach level 7 and deal 40 player damage while fielding a Veinrunner.",
    {
      kind: "all",
      conditions: [
        { kind: "reach_level", level: 7 },
        {
          kind: "player_damage_while_fielding_trait",
          damage: 40,
          traitId: "cinderwell-veinrunner",
        },
      ],
    },
  ),
  unlock(
    "cinderwell-hexcrown",
    "Verdict Rank",
    "Reach level 8 and field 8 unique star levels of Hollowcourt or Hexbinder.",
    {
      kind: "all",
      conditions: [
        { kind: "reach_level", level: 8 },
        {
          kind: "unique_star_levels_with_any_trait",
          traitIds: ["cinderwell-hollowcourt", "cinderwell-hexbinder"],
          count: 8,
        },
      ],
    },
  ),
  unlock(
    "cinderwell-hearthsaint",
    "Night Vigil Roll",
    "Reach level 8 and field three unique Hearthkeepers.",
    {
      kind: "all",
      conditions: [
        { kind: "reach_level", level: 8 },
        { kind: "unique_champions_with_any_trait", traitIds: ["cinderwell-hearthkeeper"], count: 3 },
      ],
    },
  ),
  unlock(
    "cinderwell-vesperkiln",
    "Firsthearth Walk",
    "Complete the Hearth Temper quest and field a 2-star Anvilkin.",
    {
      kind: "all",
      conditions: [
        { kind: "quest_complete", questId: "cinderwell-quest-hearth-temper" },
        { kind: "field_star", minStar: 2, traitId: "cinderwell-anvilkin" },
      ],
    },
  ),
  unlock(
    "cinderwell-aurelglass",
    "Glassroad Volley",
    "Complete the Glassroad quest and field four unique Longshot champions.",
    {
      kind: "all",
      conditions: [
        { kind: "quest_complete", questId: "cinderwell-quest-glassroad" },
        { kind: "unique_champions_with_any_trait", traitIds: ["cinderwell-longshot"], count: 4 },
      ],
    },
  ),
  unlock(
    "cinderwell-umbrabailiff",
    "Regent Roll",
    "Reach level 9 and field six unique Hollowcourt or Warden champions.",
    {
      kind: "all",
      conditions: [
        { kind: "reach_level", level: 9 },
        {
          kind: "unique_champions_with_any_trait",
          traitIds: ["cinderwell-hollowcourt", "cinderwell-warden"],
          count: 6,
        },
      ],
    },
  ),
  unlock(
    "cinderwell-solwell",
    "Sunwell Census",
    "Reach level 9, complete the Tide Chart quest, and field three unique Cinderseers.",
    {
      kind: "all",
      conditions: [
        { kind: "reach_level", level: 9 },
        { kind: "quest_complete", questId: "cinderwell-quest-tide-chart" },
        { kind: "unique_champions_with_any_trait", traitIds: ["cinderwell-cinderseer"], count: 3 },
      ],
    },
  ),
];
