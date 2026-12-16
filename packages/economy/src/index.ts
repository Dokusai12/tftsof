import type { PlayerState, SharedPoolState } from "@cinderwell/protocol";
import type { RulesetDefinition } from "@cinderwell/content";

export interface EconomyTables {
  readonly ruleset: RulesetDefinition;
}

export interface ShopRollRequest {
  readonly player: PlayerState;
  readonly pool: SharedPoolState;
  readonly tables: EconomyTables;
  readonly seed: string;
}

export class EconomyNotImplementedError extends Error {
  constructor(system: string) {
    super(`${system} is not implemented in Wave 0.`);
    this.name = "EconomyNotImplementedError";
  }
}

export function rollShop(_request: ShopRollRequest): PlayerState["shop"] {
  throw new EconomyNotImplementedError("Shop rolling");
}

export const ECONOMY_PACKAGE_STATUS = "stub" as const;

export type { PlayerState, SharedPoolState };
