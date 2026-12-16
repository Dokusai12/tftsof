export interface ShopSlotModel {
  readonly slotIndex: number;
  readonly championName: string | null;
  readonly cost: number | null;
  readonly sold: boolean;
  readonly affordable: boolean;
}

export interface BenchSlotModel {
  readonly slot: number;
  readonly instanceId: string | null;
  readonly championName: string | null;
  readonly starLevel: number | null;
  readonly selected: boolean;
}

export interface StandingModel {
  readonly playerId: string;
  readonly displayName: string;
  readonly health: number;
  readonly gold: number;
  readonly level: number;
  readonly eliminated: boolean;
  readonly isHuman: boolean;
  readonly inspecting: boolean;
}

export interface MatchHudModel {
  readonly stageLabel: string;
  readonly phase: string;
  readonly gold: number;
  readonly level: number;
  readonly experience: number;
  readonly health: number;
  readonly shopLocked: boolean;
  readonly freeRerolls: number;
  readonly lastError: string | null;
  readonly combatSummary: string | null;
  readonly canAct: boolean;
  readonly inspectingName: string | null;
}
