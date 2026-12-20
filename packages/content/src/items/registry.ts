import { CINDERWELL_ITEM_CATALOGUE } from "./catalogue.js";
import { componentHandlers } from "./handlers-components.js";
import { completedHandlers } from "./handlers-completed.js";
import {
  expansionArtifactHandlers,
  expansionConsumableHandlers,
  expansionEmblemHandlers,
  expansionRadiantHandlers,
} from "./handlers-expansion.js";
import { artifactHandlers, consumableHandlers, emblemHandlers, radiantHandlers } from "./handlers-specials.js";
import type { ItemEffectInput, ItemHandler, ItemResolution } from "./types.js";

export const CINDERWELL_ITEM_HANDLERS: Readonly<Record<string, ItemHandler>> = {
  ...componentHandlers,
  ...completedHandlers,
  ...emblemHandlers,
  ...radiantHandlers,
  ...artifactHandlers,
  ...consumableHandlers,
  ...expansionEmblemHandlers,
  ...expansionRadiantHandlers,
  ...expansionArtifactHandlers,
  ...expansionConsumableHandlers,
};

export function listImplementedItemHandlerIds(): readonly string[] {
  return Object.keys(CINDERWELL_ITEM_HANDLERS).sort((left, right) => left.localeCompare(right));
}

export function hasItemHandler(handlerId: string): boolean {
  return CINDERWELL_ITEM_HANDLERS[handlerId] !== undefined;
}

export function applyItemEffect(handlerId: string, input: ItemEffectInput): ItemResolution {
  const handler = CINDERWELL_ITEM_HANDLERS[handlerId];
  if (handler === undefined) {
    throw new Error(`No content item handler is registered for '${handlerId}'.`);
  }
  return handler(input);
}

export function itemHandlerCoverage(): {
  readonly itemCount: number;
  readonly implementedHandlerCount: number;
  readonly unimplementedHandlerIds: readonly string[];
} {
  const unimplementedHandlerIds = CINDERWELL_ITEM_CATALOGUE.filter(
    (item) => !item.implemented || !hasItemHandler(item.effectHandlerId),
  ).map((item) => item.effectHandlerId);
  return {
    itemCount: CINDERWELL_ITEM_CATALOGUE.length,
    implementedHandlerCount: CINDERWELL_ITEM_CATALOGUE.length - unimplementedHandlerIds.length,
    unimplementedHandlerIds,
  };
}
