import { CINDERWELL_ITEM_CATALOGUE } from "./catalogue.js";
import type { ItemCatalogueEntry } from "./types.js";

export function recipeKey(left: string, right: string): string {
  return [left, right].sort((a, b) => a.localeCompare(b)).join("+");
}

export interface ItemRecipe {
  readonly left: string;
  readonly right: string;
  readonly resultId: string;
}

export const CINDERWELL_ITEM_RECIPES: readonly ItemRecipe[] = CINDERWELL_ITEM_CATALOGUE.flatMap((item) => {
  if (item.recipe === null) {
    return [];
  }
  const [left, right] = item.recipe[0] <= item.recipe[1] ? item.recipe : [item.recipe[1], item.recipe[0]];
  return [{ left, right, resultId: item.id }];
});

const recipeIndex = new Map(CINDERWELL_ITEM_RECIPES.map((recipe) => [recipeKey(recipe.left, recipe.right), recipe.resultId]));

export function resolveItemRecipe(left: string, right: string): string | null {
  return recipeIndex.get(recipeKey(left, right)) ?? null;
}

export function craftedItem(left: string, right: string): ItemCatalogueEntry | null {
  const resultId = resolveItemRecipe(left, right);
  if (resultId === null) {
    return null;
  }
  return CINDERWELL_ITEM_CATALOGUE.find((item) => item.id === resultId) ?? null;
}
