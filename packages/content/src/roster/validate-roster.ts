import { abilityHandlerIdSchema } from "../schemas/definitions.js";
import { validateContentPack, type ContentValidationIssue } from "../validation/validate-pack.js";
import { hasAbilityHandler } from "../abilities/registry.js";
import { CINDERWELL_ROSTER_CATALOGUE } from "./champions.js";
import { CINDERWELL_ROSTER_DESIGN_TARGETS } from "./design-targets.js";
import { CINDERWELL_ROSTER_PACK } from "./pack.js";
import { CINDERWELL_TRAITS } from "./traits.js";

export interface RosterValidationResult {
  readonly ok: boolean;
  readonly issues: readonly ContentValidationIssue[];
}

function uniqueField(
  values: readonly string[],
  path: string,
  label: string,
): ContentValidationIssue[] {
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

export function validateCinderwellRoster(rawPack: unknown = CINDERWELL_ROSTER_PACK): RosterValidationResult {
  const packResult = validateContentPack(rawPack);
  const issues: ContentValidationIssue[] = [...packResult.issues];

  if (!packResult.ok || packResult.pack === null) {
    return { ok: false, issues };
  }

  const pack = packResult.pack;
  const validCosts = new Set<number>(CINDERWELL_ROSTER_DESIGN_TARGETS.validCosts);

  issues.push(
    ...uniqueField(
      pack.champions.map((champion) => champion.id),
      "champions",
      "champion id",
    ),
    ...uniqueField(
      CINDERWELL_ROSTER_CATALOGUE.map((champion) => champion.role),
      "catalogue.role",
      "role",
    ),
    ...uniqueField(
      CINDERWELL_ROSTER_CATALOGUE.map((champion) => champion.abilityName),
      "catalogue.abilityName",
      "ability name",
    ),
    ...uniqueField(
      CINDERWELL_ROSTER_CATALOGUE.map((champion) => champion.abilityDescription),
      "catalogue.abilityDescription",
      "ability description",
    ),
    ...uniqueField(
      pack.champions.map((champion) => champion.abilityHandlerId),
      "champions.abilityHandlerId",
      "ability handler id",
    ),
  );

  if (pack.champions.length !== CINDERWELL_ROSTER_DESIGN_TARGETS.championCount) {
    issues.push({
      path: "champions",
      message: `Expected ${CINDERWELL_ROSTER_DESIGN_TARGETS.championCount} champions, found ${pack.champions.length}.`,
    });
  }

  const costCounts = new Map<number, number>();
  for (const champion of pack.champions) {
    if (!validCosts.has(champion.cost)) {
      issues.push({
        path: `champions.${champion.id}.cost`,
        message: `Champion '${champion.id}' has invalid cost ${champion.cost}.`,
      });
    }
    costCounts.set(champion.cost, (costCounts.get(champion.cost) ?? 0) + 1);

    const handlerParse = abilityHandlerIdSchema.safeParse(champion.abilityHandlerId);
    if (!handlerParse.success) {
      issues.push({
        path: `champions.${champion.id}.abilityHandlerId`,
        message: `Champion '${champion.id}' is missing a valid ability handler id.`,
      });
    }
    if (!hasAbilityHandler(champion.abilityHandlerId)) {
      issues.push({
        path: `champions.${champion.id}.abilityHandlerId`,
        message: `Champion '${champion.id}' references unimplemented handler '${champion.abilityHandlerId}'.`,
      });
    }
  }

  for (const [cost, expected] of Object.entries(CINDERWELL_ROSTER_DESIGN_TARGETS.championsByCost)) {
    const actual = costCounts.get(Number(cost)) ?? 0;
    if (actual !== expected) {
      issues.push({
        path: "champions.cost",
        message: `Cost ${cost} expected ${expected} champions, found ${actual}.`,
      });
    }
  }

  const traitIds = new Set(pack.traits.map((trait) => trait.id));
  for (const trait of CINDERWELL_TRAITS) {
    if (trait.breakpoints.length === 0) {
      issues.push({
        path: `traits.${trait.id}.breakpoints`,
        message: `Trait '${trait.id}' has no breakpoints.`,
      });
    }
  }
  for (const champion of pack.champions) {
    for (const traitId of champion.traitIds) {
      if (!traitIds.has(traitId)) {
        issues.push({
          path: `champions.${champion.id}.traitIds`,
          message: `Champion '${champion.id}' references unknown trait '${traitId}'.`,
        });
      }
    }
  }

  const catalogueIds = new Set(CINDERWELL_ROSTER_CATALOGUE.map((entry) => entry.id));
  for (const champion of pack.champions) {
    if (!catalogueIds.has(champion.id)) {
      issues.push({
        path: `champions.${champion.id}`,
        message: `Pack champion '${champion.id}' is missing from the companion catalogue.`,
      });
    }
  }

  return { ok: issues.length === 0, issues };
}
