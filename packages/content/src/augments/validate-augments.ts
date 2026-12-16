import { abilityHandlerIdSchema, augmentDefinitionSchema } from "../schemas/definitions.js";
import { validateContentPack, type ContentValidationIssue } from "../validation/validate-pack.js";
import { CINDERWELL_AUGMENT_CATALOGUE } from "./catalogue.js";
import { CINDERWELL_AUGMENT_DESIGN_TARGETS } from "./design-targets.js";
import { FORBIDDEN_REFERENCE_AUGMENT_NAMES } from "./forbidden-names.js";
import { CINDERWELL_AUGMENT_PACK } from "./pack.js";
import { hasAugmentHandler } from "./registry.js";
import {
  AUGMENT_CATEGORIES,
  AUGMENT_TIERS,
  type CinderwellAugmentCatalogueEntry,
} from "./types.js";

export interface AugmentValidationResult {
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

function containsForbiddenName(entry: CinderwellAugmentCatalogueEntry): string | undefined {
  const haystack = `${entry.name} ${entry.description}`.toLowerCase();
  return FORBIDDEN_REFERENCE_AUGMENT_NAMES.find((forbidden) => haystack.includes(forbidden));
}

export function validateCinderwellAugments(
  catalogue: readonly CinderwellAugmentCatalogueEntry[] = CINDERWELL_AUGMENT_CATALOGUE,
  rawPack: unknown = CINDERWELL_AUGMENT_PACK,
): AugmentValidationResult {
  const packResult = validateContentPack(rawPack);
  const issues: ContentValidationIssue[] = [...packResult.issues];

  if (!packResult.ok || packResult.pack === null) {
    return { ok: false, issues };
  }

  const pack = packResult.pack;
  const validTiers = new Set<string>(AUGMENT_TIERS);
  const validCategories = new Set<string>(AUGMENT_CATEGORIES);

  issues.push(
    ...uniqueField(
      catalogue.map((entry) => entry.id),
      "augments.id",
      "augment id",
    ),
    ...uniqueField(
      catalogue.map((entry) => entry.name),
      "augments.name",
      "augment name",
    ),
    ...uniqueField(
      catalogue.map((entry) => entry.effectHandlerId),
      "augments.effectHandlerId",
      "augment handler id",
    ),
    ...uniqueField(
      catalogue.map((entry) => entry.description),
      "augments.description",
      "augment description",
    ),
  );

  if (catalogue.length !== CINDERWELL_AUGMENT_DESIGN_TARGETS.catalogueCount) {
    issues.push({
      path: "augments",
      message: `Expected ${CINDERWELL_AUGMENT_DESIGN_TARGETS.catalogueCount} catalogue augments, found ${catalogue.length}.`,
    });
  }

  if (pack.augments.length !== catalogue.length) {
    issues.push({
      path: "pack.augments",
      message: `Pack augment count ${pack.augments.length} does not match catalogue count ${catalogue.length}.`,
    });
  }

  const packIds = new Set(pack.augments.map((augment) => String(augment.id)));
  const categoriesSeen = new Set<string>();
  const tiersSeen = new Set<string>();

  for (const entry of catalogue) {
    categoriesSeen.add(entry.category);
    tiersSeen.add(entry.tier);

    if (!validTiers.has(entry.tier)) {
      issues.push({
        path: `augments.${entry.id}.tier`,
        message: `Augment '${entry.id}' has invalid tier '${entry.tier}'.`,
      });
    }
    if (!validCategories.has(entry.category)) {
      issues.push({
        path: `augments.${entry.id}.category`,
        message: `Augment '${entry.id}' has invalid category '${entry.category}'.`,
      });
    }

    const parsed = augmentDefinitionSchema.safeParse({
      id: entry.id,
      name: entry.name,
      effectHandlerId: entry.effectHandlerId,
      changesMatchRules: entry.changesMatchRules,
    });
    if (!parsed.success) {
      issues.push({
        path: `augments.${entry.id}`,
        message: `Augment '${entry.id}' failed the shared augment schema.`,
      });
    }

    const handlerParse = abilityHandlerIdSchema.safeParse(entry.effectHandlerId);
    if (!handlerParse.success) {
      issues.push({
        path: `augments.${entry.id}.effectHandlerId`,
        message: `Augment '${entry.id}' is missing a valid handler id.`,
      });
    }

    if (!packIds.has(entry.id)) {
      issues.push({
        path: `augments.${entry.id}`,
        message: `Catalogue augment '${entry.id}' is missing from the augment pack.`,
      });
    }

    const forbidden = containsForbiddenName(entry);
    if (forbidden !== undefined) {
      issues.push({
        path: `augments.${entry.id}.name`,
        message: `Augment '${entry.id}' uses forbidden reference name fragment '${forbidden}'.`,
      });
    }

    if (entry.implementation === "implemented") {
      if (entry.effects.length === 0) {
        issues.push({
          path: `augments.${entry.id}.effects`,
          message: `Implemented augment '${entry.id}' has no effect specs.`,
        });
      }
      if (!hasAugmentHandler(entry.effectHandlerId)) {
        issues.push({
          path: `augments.${entry.id}.effectHandlerId`,
          message: `Implemented augment '${entry.id}' references unregistered handler '${entry.effectHandlerId}'.`,
        });
      }
      if (entry.unimplementedReason !== undefined) {
        issues.push({
          path: `augments.${entry.id}.unimplementedReason`,
          message: `Implemented augment '${entry.id}' must not carry an unimplemented reason.`,
        });
      }
    } else {
      if (entry.unimplementedReason === undefined || entry.unimplementedReason.length === 0) {
        issues.push({
          path: `augments.${entry.id}.unimplementedReason`,
          message: `Unimplemented augment '${entry.id}' must state why it is unimplemented.`,
        });
      }
      if (hasAugmentHandler(entry.effectHandlerId)) {
        issues.push({
          path: `augments.${entry.id}.effectHandlerId`,
          message: `Unimplemented augment '${entry.id}' must not register a silent handler.`,
        });
      }
      if (entry.effects.length !== 0) {
        issues.push({
          path: `augments.${entry.id}.effects`,
          message: `Unimplemented augment '${entry.id}' must not pretend to have implemented effects.`,
        });
      }
    }
  }

  for (const category of AUGMENT_CATEGORIES) {
    if (!categoriesSeen.has(category)) {
      issues.push({
        path: "augments.category",
        message: `Catalogue is missing category '${category}'.`,
      });
    }
  }
  for (const tier of AUGMENT_TIERS) {
    if (!tiersSeen.has(tier)) {
      issues.push({
        path: "augments.tier",
        message: `Catalogue is missing tier '${tier}'.`,
      });
    }
  }

  return { ok: issues.length === 0, issues };
}
