import { CINDERWELL_ROSTER_CATALOGUE } from "../roster/champions.js";
import { CINDERWELL_ROSTER_DESIGN_TARGETS } from "../roster/design-targets.js";
import { CINDERWELL_TRAITS } from "../roster/traits.js";
import type { ContentValidationIssue } from "../validation/validate-pack.js";
import { CINDERWELL_PROGRESSION } from "./catalogue.js";
import type { UnlockCondition } from "./types.js";

export interface ProgressionValidationResult {
  readonly ok: boolean;
  readonly issues: readonly ContentValidationIssue[];
}

function unique(values: readonly string[], path: string, label: string): ContentValidationIssue[] {
  const seen = new Set<string>();
  const issues: ContentValidationIssue[] = [];
  for (const value of values) {
    if (seen.has(value)) {
      issues.push({ path, message: `Duplicate ${label} '${value}'.` });
    }
    seen.add(value);
  }
  return issues;
}

function collectTraitIds(condition: UnlockCondition, into: Set<string>): void {
  switch (condition.kind) {
    case "all":
      for (const child of condition.conditions) {
        collectTraitIds(child, into);
      }
      return;
    case "unique_champions_with_any_trait":
    case "unique_star_levels_with_any_trait":
      for (const traitId of condition.traitIds) {
        into.add(traitId);
      }
      return;
    case "field_star":
      if (condition.traitId !== undefined) {
        into.add(condition.traitId);
      }
      return;
    case "player_damage_while_fielding_trait":
    case "interest_while_fielding_trait":
      into.add(condition.traitId);
      return;
    default:
      return;
  }
}

export function validateCinderwellProgression(): ProgressionValidationResult {
  const issues: ContentValidationIssue[] = [];
  const unlockable = CINDERWELL_ROSTER_CATALOGUE.filter((champion) => champion.unlockable);
  const unlockIds = CINDERWELL_PROGRESSION.unlockQuests.map((quest) => quest.championId);
  const traitIds = new Set<string>(CINDERWELL_TRAITS.map((trait) => trait.id));
  const questIds = new Set(CINDERWELL_PROGRESSION.setQuests.map((quest) => quest.id));
  const enemyIds = new Set(CINDERWELL_PROGRESSION.pveEnemyTypes.map((enemy) => enemy.id));
  const championIds = new Set(CINDERWELL_ROSTER_CATALOGUE.map((champion) => champion.id));

  issues.push(
    ...unique(unlockIds, "unlockQuests", "unlock champion"),
    ...unique(
      CINDERWELL_PROGRESSION.setQuests.map((quest) => quest.id),
      "setQuests",
      "set quest",
    ),
    ...unique(
      CINDERWELL_PROGRESSION.openingEncounters.map((encounter) => encounter.id),
      "openingEncounters",
      "opening encounter",
    ),
    ...unique(
      CINDERWELL_PROGRESSION.pveEnemyTypes.map((enemy) => enemy.id),
      "pveEnemyTypes",
      "PvE enemy type",
    ),
    ...unique(
      CINDERWELL_PROGRESSION.pveEncounters.map((encounter) => encounter.id),
      "pveEncounters",
      "PvE encounter",
    ),
  );

  if (unlockable.length !== CINDERWELL_ROSTER_DESIGN_TARGETS.unlockableChampionCount) {
    issues.push({
      path: "roster.unlockable",
      message: `Roster unlockable count is ${unlockable.length}, expected ${CINDERWELL_ROSTER_DESIGN_TARGETS.unlockableChampionCount}.`,
    });
  }
  if (CINDERWELL_PROGRESSION.unlockQuests.length !== unlockable.length) {
    issues.push({
      path: "unlockQuests",
      message: `Expected ${unlockable.length} unlock quests, found ${CINDERWELL_PROGRESSION.unlockQuests.length}.`,
    });
  }

  const unlockableIds = new Set(unlockable.map((champion) => champion.id));
  for (const champion of unlockable) {
    if (!unlockIds.includes(champion.id)) {
      issues.push({
        path: `unlockQuests.${champion.id}`,
        message: `Unlockable champion '${champion.id}' has no unlock quest.`,
      });
    }
  }
  for (const quest of CINDERWELL_PROGRESSION.unlockQuests) {
    if (!unlockableIds.has(quest.championId)) {
      issues.push({
        path: `unlockQuests.${quest.championId}`,
        message: `Unlock quest references champion '${quest.championId}' that is not unlockable.`,
      });
    }
    if (!championIds.has(quest.championId)) {
      issues.push({
        path: `unlockQuests.${quest.championId}`,
        message: `Unlock quest references unknown champion '${quest.championId}'.`,
      });
    }
    const usedTraits = new Set<string>();
    collectTraitIds(quest.condition, usedTraits);
    for (const traitId of usedTraits) {
      if (!traitIds.has(traitId)) {
        issues.push({
          path: `unlockQuests.${quest.championId}`,
          message: `Unlock quest '${quest.championId}' references unknown trait '${traitId}'.`,
        });
      }
    }
    if (quest.condition.kind === "all") {
      for (const child of quest.condition.conditions) {
        if (child.kind === "quest_complete" && !questIds.has(child.questId)) {
          issues.push({
            path: `unlockQuests.${quest.championId}`,
            message: `Unlock quest '${quest.championId}' references unknown set quest '${child.questId}'.`,
          });
        }
      }
    }
    if (quest.numbersStatus !== "assumption") {
      issues.push({
        path: `unlockQuests.${quest.championId}.numbersStatus`,
        message: "Unlock thresholds must be labelled assumptions.",
      });
    }
  }

  for (const encounter of CINDERWELL_PROGRESSION.openingEncounters) {
    if (encounter.options.length < 2) {
      issues.push({
        path: `openingEncounters.${encounter.id}`,
        message: `Opening encounter '${encounter.id}' needs at least two options.`,
      });
    }
    issues.push(
      ...unique(
        encounter.options.map((option) => option.id),
        `openingEncounters.${encounter.id}.options`,
        "option",
      ),
    );
  }

  for (const encounter of CINDERWELL_PROGRESSION.pveEncounters) {
    if (encounter.spawns.length === 0) {
      issues.push({
        path: `pveEncounters.${encounter.id}`,
        message: `PvE encounter '${encounter.id}' has no spawns.`,
      });
    }
    for (const spawn of encounter.spawns) {
      if (!enemyIds.has(spawn.enemyTypeId)) {
        issues.push({
          path: `pveEncounters.${encounter.id}`,
          message: `PvE encounter '${encounter.id}' references unknown enemy '${spawn.enemyTypeId}'.`,
        });
      }
    }
  }

  if (CINDERWELL_PROGRESSION.draftRules.offerCount < 8) {
    issues.push({
      path: "draftRules.offerCount",
      message: "Shared draft offer count must cover an eight-player lobby.",
    });
  }

  return { ok: issues.length === 0, issues };
}
