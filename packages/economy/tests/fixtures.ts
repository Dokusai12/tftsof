import type { ChampionDefinition } from "@cinderwell/content";
import {
  championIdSchema,
  playerIdSchema,
  traitIdSchema,
  type ChampionId,
  type PlayerId,
  type PlayerState,
} from "@cinderwell/protocol";

import { createEmptyShop } from "../src/index.js";

export function championId(id: string): ChampionId {
  return championIdSchema.parse(id);
}

export function playerId(id: string): PlayerId {
  return playerIdSchema.parse(id);
}

export function makeChampion(
  id: string,
  cost: number,
  unlockable = false,
): ChampionDefinition {
  return {
    id: championId(id),
    name: id,
    cost,
    traitIds: [traitIdSchema.parse("cinder-trait")],
    abilityHandlerId: "cinder.handler",
    unlockable,
  };
}

export const TEST_ROSTER: readonly ChampionDefinition[] = [
  makeChampion("cinder-ash-warden", 1),
  makeChampion("cinder-ember-scout", 1),
  makeChampion("cinder-kiln-guard", 2),
  makeChampion("cinder-forge-adept", 3),
  makeChampion("cinder-vault-keeper", 4),
  makeChampion("cinder-hearth-legend", 5),
  makeChampion("cinder-prism-titan", 7, true),
];

export function makePlayer(
  id: string,
  overrides: Partial<PlayerState> = {},
): PlayerState {
  const base: PlayerState = {
    playerId: playerId(id),
    displayName: id,
    controller: "human",
    health: 100,
    gold: 10,
    experience: 0,
    level: 3,
    board: [],
    bench: [],
    shop: {
      locked: false,
      freeRerolls: 0,
      offers: [],
    },
    itemBench: [],
    traits: [],
    augments: [],
    streak: { kind: "none", length: 0 },
    combatHistory: [],
    unlockProgress: { unlockedChampionIds: [], questFlags: {} },
    encounterState: { encounterId: null, completedEncounterIds: [] },
    placement: null,
    eliminated: false,
    ready: true,
  };
  const player = { ...base, ...overrides };
  if (overrides.shop === undefined) {
    return { ...player, shop: createEmptyShop(player) };
  }
  return player;
}
