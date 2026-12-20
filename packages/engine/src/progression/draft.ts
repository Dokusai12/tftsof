import type { ChampionDefinition } from "@cinderwell/content";
import { CINDERWELL_DRAFT_RULES } from "@cinderwell/content";
import type { PlayerId, PlayerState, SharedPoolState } from "@cinderwell/protocol";
import { remainingCopies, takePoolCopies } from "@cinderwell/economy";

import type { SeededRng } from "../random/rng.js";
import { shuffleInPlace } from "../random/rng.js";
import type { SharedDraftOffer, SharedDraftSession } from "./types.js";

export function draftCostsForStage(stage: number): readonly number[] {
  const rule = CINDERWELL_DRAFT_RULES.stageCosts.find((entry) => {
    if (stage < entry.minStage) {
      return false;
    }
    return entry.maxStage === null || stage <= entry.maxStage;
  });
  return rule?.costs ?? [1, 2, 3];
}

export function draftPickOrder(players: readonly PlayerState[]): PlayerState[] {
  return [...players]
    .filter((player) => !player.eliminated)
    .sort((left, right) => {
      if (left.health !== right.health) {
        return left.health - right.health;
      }
      return left.playerId.localeCompare(right.playerId);
    });
}

export function releasedDraftPlayers(
  pickOrder: readonly PlayerState[],
  completedPicks: number,
): PlayerId[] {
  const pairSize = CINDERWELL_DRAFT_RULES.pairSize;
  const releasedCount = Math.min(pickOrder.length, (Math.floor(completedPicks / pairSize) + 1) * pairSize);
  return pickOrder.slice(0, releasedCount).map((player) => player.playerId);
}

export function buildSharedDraft(input: {
  readonly players: readonly PlayerState[];
  readonly champions: readonly ChampionDefinition[];
  readonly pool: SharedPoolState;
  readonly stage: number;
  readonly rng: SeededRng;
}): { readonly session: SharedDraftSession; readonly pool: SharedPoolState } {
  const costs = new Set(draftCostsForStage(input.stage));
  const unlockedAnywhere = new Set(
    input.players.flatMap((player) => player.unlockProgress.unlockedChampionIds),
  );
  const eligible = input.champions.filter((champion) => {
    if (!costs.has(champion.cost) && !(champion.cost === 7 && costs.has(5))) {
      return false;
    }
    if (champion.unlockable && !unlockedAnywhere.has(champion.id)) {
      return false;
    }
    return remainingCopies(input.pool, champion.id) > 0;
  });
  const shuffled = shuffleInPlace([...eligible], input.rng);
  let pool = input.pool;
  const offers: SharedDraftOffer[] = [];
  for (const champion of shuffled) {
    if (offers.length >= CINDERWELL_DRAFT_RULES.offerCount) {
      break;
    }
    const taken = takePoolCopies(pool, champion.id, 1);
    if (!taken.ok) {
      continue;
    }
    pool = taken.value;
    offers.push({
      offerIndex: offers.length,
      championId: champion.id,
      cost: champion.cost,
      takenByPlayerId: null,
    });
  }
  const pickOrder = draftPickOrder(input.players);
  return {
    session: {
      offers,
      pickOrder: pickOrder.map((player) => player.playerId),
      releasedPlayerIds: releasedDraftPlayers(pickOrder, 0),
    },
    pool,
  };
}
