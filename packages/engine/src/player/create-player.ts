import type { PlayerControllerKind, PlayerState, ShopOffer } from "@cinderwell/protocol";

import { MATCH_ASSUMPTIONS } from "../assumptions.js";
import { asPlayerId } from "../ids.js";

export interface CreatePlayerRequest {
  readonly playerId: string;
  readonly displayName: string;
  readonly controller: PlayerControllerKind;
}

export function createPlaceholderShop(): PlayerState["shop"] {
  const offers: ShopOffer[] = [];
  for (let slotIndex = 0; slotIndex < MATCH_ASSUMPTIONS.shopOfferCount; slotIndex += 1) {
    offers.push({
      slotIndex,
      championId: null,
      cost: null,
      sold: false,
    });
  }
  return {
    locked: false,
    freeRerolls: 0,
    offers,
  };
}

export function createPlayerState(request: CreatePlayerRequest): PlayerState {
  return {
    playerId: asPlayerId(request.playerId),
    displayName: request.displayName,
    controller: request.controller,
    health: MATCH_ASSUMPTIONS.startingHealth,
    gold: MATCH_ASSUMPTIONS.startingGold,
    experience: MATCH_ASSUMPTIONS.startingExperience,
    level: MATCH_ASSUMPTIONS.startingLevel,
    board: [],
    bench: [],
    shop: createPlaceholderShop(),
    itemBench: [],
    traits: [],
    augments: [],
    streak: { kind: "none", length: 0 },
    combatHistory: [],
    unlockProgress: { unlockedChampionIds: [], questFlags: {} },
    encounterState: { encounterId: null, completedEncounterIds: [] },
    placement: null,
    eliminated: false,
    ready: false,
  };
}

export function defaultPlayers(): CreatePlayerRequest[] {
  return Array.from({ length: MATCH_ASSUMPTIONS.playerCount }, (_, index) => ({
    playerId: `p${index + 1}`,
    displayName: `Player ${index + 1}`,
    controller: index === 0 ? "human" : "ai",
  }));
}
