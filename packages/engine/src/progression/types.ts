import type { ChampionCombatStats, PlayerId } from "@cinderwell/protocol";

export interface PlayerProgressionState {
  readonly counters: Readonly<Record<string, number>>;
  readonly lifetimeFieldedChampionIds: readonly string[];
  readonly pendingShopGuaranteeIds: readonly string[];
  readonly openingChoiceId: string | null;
  readonly draftOfferIndex: number | null;
  readonly planningRerolls: number;
  readonly lastLootGold: number;
  readonly lastLootChampionId: string | null;
  readonly completedQuestKeys: readonly string[];
}

export interface OpeningEncounterSession {
  readonly encounterId: string;
  readonly name: string;
  readonly optionIds: readonly string[];
}

export interface SharedDraftOffer {
  readonly offerIndex: number;
  readonly championId: string;
  readonly cost: number;
  readonly takenByPlayerId: string | null;
}

export interface SharedDraftSession {
  readonly offers: readonly SharedDraftOffer[];
  readonly pickOrder: readonly PlayerId[];
  readonly releasedPlayerIds: readonly PlayerId[];
}

export interface ProgressionSnapshot {
  readonly openingEncounter: OpeningEncounterSession | null;
  readonly sharedDraft: SharedDraftSession | null;
  readonly players: Readonly<Record<string, PlayerProgressionState>>;
  readonly pveEncounterId: string | null;
}

export function emptyPlayerProgression(): PlayerProgressionState {
  return {
    counters: {},
    lifetimeFieldedChampionIds: [],
    pendingShopGuaranteeIds: [],
    openingChoiceId: null,
    draftOfferIndex: null,
    planningRerolls: 0,
    lastLootGold: 0,
    lastLootChampionId: null,
    completedQuestKeys: [],
  };
}

export type CombatStatsTable = Readonly<Record<string, ChampionCombatStats>>;
