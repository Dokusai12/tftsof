import { CINDERWELL_AUGMENT_CATALOGUE } from "./catalogue.js";
import { applyAugmentSpecs, DEFAULT_AUGMENT_PLAYER_VIEW } from "./runtime.js";
import type {
  AugmentHandler,
  AugmentPlayerView,
  AugmentResolution,
  CinderwellAugmentCatalogueEntry,
} from "./types.js";

function handlerFor(entry: CinderwellAugmentCatalogueEntry): AugmentHandler {
  return (augmentId, input) => applyAugmentSpecs({ ...entry, id: augmentId }, input);
}

export const CINDERWELL_AUGMENT_HANDLERS: Readonly<Record<string, AugmentHandler>> = Object.fromEntries(
  CINDERWELL_AUGMENT_CATALOGUE.filter((entry) => entry.implementation === "implemented").map(
    (entry) => [entry.effectHandlerId, handlerFor(entry)],
  ),
);

export function listImplementedAugmentHandlerIds(): readonly string[] {
  return Object.keys(CINDERWELL_AUGMENT_HANDLERS).sort((left, right) => left.localeCompare(right));
}

export function hasAugmentHandler(handlerId: string): boolean {
  return CINDERWELL_AUGMENT_HANDLERS[handlerId] !== undefined;
}

export function applyAugment(
  handlerId: string,
  input: AugmentPlayerView = DEFAULT_AUGMENT_PLAYER_VIEW,
): AugmentResolution {
  const handler = CINDERWELL_AUGMENT_HANDLERS[handlerId];
  if (handler === undefined) {
    throw new Error(`No content augment handler is registered for '${handlerId}'.`);
  }
  const entry = CINDERWELL_AUGMENT_CATALOGUE.find((candidate) => candidate.effectHandlerId === handlerId);
  if (entry === undefined) {
    throw new Error(`No augment catalogue entry uses handler '${handlerId}'.`);
  }
  return handler(entry.id, input);
}

export function augmentHandlerCoverage(): {
  readonly catalogueCount: number;
  readonly implementedCount: number;
  readonly unimplementedCount: number;
  readonly unimplementedIds: readonly string[];
} {
  const unimplementedIds = CINDERWELL_AUGMENT_CATALOGUE.filter(
    (entry) => entry.implementation === "unimplemented",
  ).map((entry) => entry.id);
  return {
    catalogueCount: CINDERWELL_AUGMENT_CATALOGUE.length,
    implementedCount: CINDERWELL_AUGMENT_CATALOGUE.length - unimplementedIds.length,
    unimplementedCount: unimplementedIds.length,
    unimplementedIds,
  };
}
