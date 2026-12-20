import { abilityHandlerIdSchema } from "../schemas/definitions.js";
import { validateContentPack, type ContentValidationIssue } from "../validation/validate-pack.js";
import { CINDERWELL_TRAITS } from "../roster/traits.js";
import { CINDERWELL_ITEM_CATALOGUE } from "./catalogue.js";
import { CINDERWELL_COMPONENTS } from "./components.js";
import {
  CINDERWELL_COMPONENT_IDS,
  CINDERWELL_ITEM_DESIGN_TARGETS,
  CINDERWELL_REQUIRED_ORIGIN_EMBLEM_TRAITS,
} from "./design-targets.js";
import { CINDERWELL_ITEM_PACK } from "./pack.js";
import { CINDERWELL_ITEM_RECIPES, recipeKey, resolveItemRecipe } from "./recipes.js";
import { hasItemHandler } from "./registry.js";

export interface ItemValidationResult {
  readonly ok: boolean;
  readonly issues: readonly ContentValidationIssue[];
}

const RIOT_ITEM_NAMES = [
  "b.f. sword",
  "chain vest",
  "frying pan",
  "giant's belt",
  "needlessly large rod",
  "negatron cloak",
  "recurve bow",
  "sparring gloves",
  "spatula",
  "tear of the goddess",
  "bloodthirster",
  "blue buff",
  "deathblade",
  "rabadon's deathcap",
  "infinity edge",
  "guardian angel",
  "warmog's armor",
  "thief's gloves",
  "ionic spark",
  "morellonomicon",
  "last whisper",
  "giant slayer",
  "jeweled gauntlet",
  "spear of shojin",
  "hand of justice",
  "quicksilver",
  "gargoyle stoneplate",
  "sunfire cape",
  "bramble vest",
  "dragon's claw",
  "adaptive helm",
  "nashor's tooth",
  "titan's resolve",
  "crownguard",
  "steadfast heart",
  "guinsoo's rageblade",
  "runaan's hurricane",
  "statikk shiv",
  "hextech gunblade",
  "archangel's staff",
  "redemption",
  "zeke's herald",
  "locket of the iron solari",
  "edge of night",
  "sterak's gage",
  "protectors vow",
  "rapid firecannon",
  "lich bane",
];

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

export function validateCinderwellItems(rawPack: unknown = CINDERWELL_ITEM_PACK): ItemValidationResult {
  const packResult = validateContentPack(rawPack);
  const issues: ContentValidationIssue[] = [...packResult.issues];

  if (!packResult.ok || packResult.pack === null) {
    return { ok: false, issues };
  }

  const pack = packResult.pack;
  issues.push(
    ...uniqueField(
      pack.items.map((item) => item.id),
      "items",
      "item id",
    ),
    ...uniqueField(
      pack.items.map((item) => item.name.toLowerCase()),
      "items.name",
      "item name",
    ),
    ...uniqueField(
      CINDERWELL_ITEM_CATALOGUE.map((item) => item.effectHandlerId),
      "catalogue.effectHandlerId",
      "item handler id",
    ),
    ...uniqueField(
      CINDERWELL_ITEM_CATALOGUE.map((item) => item.description),
      "catalogue.description",
      "item description",
    ),
  );

  const counts = {
    component: pack.items.filter((item) => item.category === "component").length,
    completed: pack.items.filter((item) => item.category === "completed").length,
    emblem: pack.items.filter((item) => item.category === "emblem").length,
    radiant: pack.items.filter((item) => item.category === "radiant").length,
    artifact: pack.items.filter((item) => item.category === "artifact").length,
    consumable: pack.items.filter((item) => item.category === "consumable").length,
    total: pack.items.length,
  };
  if (counts.component !== CINDERWELL_ITEM_DESIGN_TARGETS.componentCount) {
    issues.push({
      path: "items.component",
      message: `Expected ${CINDERWELL_ITEM_DESIGN_TARGETS.componentCount} components, found ${counts.component}.`,
    });
  }
  if (counts.completed !== CINDERWELL_ITEM_DESIGN_TARGETS.completedCount) {
    issues.push({
      path: "items.completed",
      message: `Expected ${CINDERWELL_ITEM_DESIGN_TARGETS.completedCount} completed items, found ${counts.completed}.`,
    });
  }
  if (counts.emblem !== CINDERWELL_ITEM_DESIGN_TARGETS.emblemCount) {
    issues.push({
      path: "items.emblem",
      message: `Expected ${CINDERWELL_ITEM_DESIGN_TARGETS.emblemCount} emblems, found ${counts.emblem}.`,
    });
  }
  if (counts.radiant !== CINDERWELL_ITEM_DESIGN_TARGETS.radiantCount) {
    issues.push({
      path: "items.radiant",
      message: `Expected ${CINDERWELL_ITEM_DESIGN_TARGETS.radiantCount} radiants, found ${counts.radiant}.`,
    });
  }
  if (counts.artifact !== CINDERWELL_ITEM_DESIGN_TARGETS.artifactCount) {
    issues.push({
      path: "items.artifact",
      message: `Expected ${CINDERWELL_ITEM_DESIGN_TARGETS.artifactCount} artifacts, found ${counts.artifact}.`,
    });
  }
  if (counts.consumable !== CINDERWELL_ITEM_DESIGN_TARGETS.consumableCount) {
    issues.push({
      path: "items.consumable",
      message: `Expected ${CINDERWELL_ITEM_DESIGN_TARGETS.consumableCount} consumables, found ${counts.consumable}.`,
    });
  }
  if (counts.total !== CINDERWELL_ITEM_DESIGN_TARGETS.totalCount) {
    issues.push({
      path: "items",
      message: `Expected ${CINDERWELL_ITEM_DESIGN_TARGETS.totalCount} items, found ${counts.total}.`,
    });
  }
  const emblemTraits = new Set(
    CINDERWELL_ITEM_CATALOGUE.filter((item) => item.emblemTraitId !== null).map((item) => item.emblemTraitId),
  );
  for (const traitId of CINDERWELL_REQUIRED_ORIGIN_EMBLEM_TRAITS) {
    if (!emblemTraits.has(traitId)) {
      issues.push({
        path: "emblems",
        message: `Missing origin emblem for trait '${traitId}'.`,
      });
    }
  }

  const itemIds = new Set(CINDERWELL_ITEM_CATALOGUE.map((item) => item.id));
  const componentIds = new Set(CINDERWELL_COMPONENTS.map((item) => item.id));
  const traitIds = new Set<string>(CINDERWELL_TRAITS.map((trait) => trait.id));
  const catalogueIds = new Set(CINDERWELL_ITEM_CATALOGUE.map((item) => item.id));

  for (const item of pack.items) {
    if (!catalogueIds.has(item.id)) {
      issues.push({
        path: `items.${item.id}`,
        message: `Pack item '${item.id}' is missing from the companion catalogue.`,
      });
    }
    const handlerParse = abilityHandlerIdSchema.safeParse(item.effectHandlerId);
    if (!handlerParse.success) {
      issues.push({
        path: `items.${item.id}.effectHandlerId`,
        message: `Item '${item.id}' is missing a valid effect handler id.`,
      });
    }
  }

  for (const item of CINDERWELL_ITEM_CATALOGUE) {
    const lowerName = item.name.toLowerCase();
    if (RIOT_ITEM_NAMES.includes(lowerName)) {
      issues.push({
        path: `catalogue.${item.id}.name`,
        message: `Item '${item.id}' uses a forbidden Riot item name.`,
      });
    }
    if (item.implemented) {
      if (!hasItemHandler(item.effectHandlerId)) {
        issues.push({
          path: `catalogue.${item.id}.effectHandlerId`,
          message: `Item '${item.id}' references unimplemented handler '${item.effectHandlerId}'.`,
        });
      }
    } else if (!item.description.toLowerCase().includes("unimplemented")) {
      issues.push({
        path: `catalogue.${item.id}.description`,
        message: `Unimplemented item '${item.id}' must say unimplemented in its description.`,
      });
    }
    if (item.emblemTraitId !== null && !traitIds.has(item.emblemTraitId)) {
      issues.push({
        path: `catalogue.${item.id}.emblemTraitId`,
        message: `Emblem '${item.id}' references unknown trait '${item.emblemTraitId}'.`,
      });
    }
    if (item.recipe !== null) {
      for (const ingredient of item.recipe) {
        if (!itemIds.has(ingredient)) {
          issues.push({
            path: `catalogue.${item.id}.recipe`,
            message: `Item '${item.id}' recipe references unknown item '${ingredient}'.`,
          });
        } else if (!componentIds.has(ingredient)) {
          issues.push({
            path: `catalogue.${item.id}.recipe`,
            message: `Item '${item.id}' recipe ingredient '${ingredient}' is not a component.`,
          });
        }
      }
      const resolved = resolveItemRecipe(item.recipe[0], item.recipe[1]);
      const resolvedReverse = resolveItemRecipe(item.recipe[1], item.recipe[0]);
      if (resolved !== item.id || resolvedReverse !== item.id) {
        issues.push({
          path: `catalogue.${item.id}.recipe`,
          message: `Recipe for '${item.id}' does not resolve in both ingredient orders.`,
        });
      }
    }
  }

  const seenRecipes = new Set<string>();
  for (const recipe of CINDERWELL_ITEM_RECIPES) {
    const key = recipeKey(recipe.left, recipe.right);
    if (seenRecipes.has(key)) {
      issues.push({
        path: "recipes",
        message: `Duplicate recipe '${key}'.`,
      });
    }
    seenRecipes.add(key);
    if (!itemIds.has(recipe.resultId)) {
      issues.push({
        path: "recipes",
        message: `Recipe '${key}' resolves to unknown item '${recipe.resultId}'.`,
      });
    }
  }

  const statComponents = CINDERWELL_COMPONENT_IDS.filter((id) => id !== "cinderwell-traitloom");
  for (let i = 0; i < statComponents.length; i += 1) {
    for (let j = i; j < statComponents.length; j += 1) {
      const left = statComponents[i];
      const right = statComponents[j];
      if (left === undefined || right === undefined) {
        continue;
      }
      if (resolveItemRecipe(left, right) === null) {
        issues.push({
          path: "recipes",
          message: `Missing completed recipe for '${left}' + '${right}'.`,
        });
      }
    }
  }
  for (const componentId of statComponents) {
    if (resolveItemRecipe("cinderwell-traitloom", componentId) === null) {
      issues.push({
        path: "recipes",
        message: `Missing emblem recipe for Traitloom + '${componentId}'.`,
      });
    }
  }
  if (resolveItemRecipe("cinderwell-traitloom", "cinderwell-traitloom") === null) {
    issues.push({
      path: "recipes",
      message: "Missing Twinloom recipe for Traitloom + Traitloom.",
    });
  }

  return { ok: issues.length === 0, issues };
}
