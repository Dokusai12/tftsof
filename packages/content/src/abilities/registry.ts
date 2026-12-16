import { CINDERWELL_ROSTER_CATALOGUE } from "../roster/champions.js";
import type { AbilityCastInput, AbilityHandler, AbilityResolution } from "../roster/types.js";
import { cost1Handlers } from "./handlers-cost-1.js";
import { cost2Handlers } from "./handlers-cost-2.js";
import { cost3Handlers } from "./handlers-cost-3.js";
import { cost4Handlers } from "./handlers-cost-4.js";
import { cost5Handlers } from "./handlers-cost-5.js";
import { cost7Handlers } from "./handlers-cost-7.js";

export const CINDERWELL_ABILITY_HANDLERS: Readonly<Record<string, AbilityHandler>> = {
  ...cost1Handlers,
  ...cost2Handlers,
  ...cost3Handlers,
  ...cost4Handlers,
  ...cost5Handlers,
  ...cost7Handlers,
};

export function listImplementedAbilityHandlerIds(): readonly string[] {
  return Object.keys(CINDERWELL_ABILITY_HANDLERS).sort((left, right) => left.localeCompare(right));
}

export function hasAbilityHandler(handlerId: string): boolean {
  return CINDERWELL_ABILITY_HANDLERS[handlerId] !== undefined;
}

export function castAbility(handlerId: string, input: AbilityCastInput): AbilityResolution {
  const handler = CINDERWELL_ABILITY_HANDLERS[handlerId];
  if (handler === undefined) {
    throw new Error(`No content ability handler is registered for '${handlerId}'.`);
  }
  return handler(input);
}

export function rosterHandlerCoverage(): {
  readonly championCount: number;
  readonly implementedHandlerCount: number;
  readonly unimplementedHandlerIds: readonly string[];
} {
  const unimplementedHandlerIds = CINDERWELL_ROSTER_CATALOGUE.filter(
    (champion) => !hasAbilityHandler(champion.abilityHandlerId),
  ).map((champion) => champion.abilityHandlerId);
  return {
    championCount: CINDERWELL_ROSTER_CATALOGUE.length,
    implementedHandlerCount: CINDERWELL_ROSTER_CATALOGUE.length - unimplementedHandlerIds.length,
    unimplementedHandlerIds,
  };
}
