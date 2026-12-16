import type { MatchEngine } from "@cinderwell/engine";
import type { MatchState, PlayerState } from "@cinderwell/protocol";

export const PLACEHOLDER_OPPONENT_LABEL =
  "Simple legal command play for this slice only. Not the finished strategic AI.";

function livingOpponents(match: MatchState, humanPlayerId: string): PlayerState[] {
  return match.players.filter(
    (player) => player.playerId !== humanPlayerId && !player.eliminated && player.controller === "ai",
  );
}

function cheapestAffordable(player: PlayerState) {
  return [...player.shop.offers]
    .filter((offer) => !offer.sold && offer.championId !== null && offer.cost !== null && offer.cost <= player.gold)
    .sort((left, right) => (left.cost ?? 0) - (right.cost ?? 0) || left.slotIndex - right.slotIndex)[0];
}

function firstEmptyBench(player: PlayerState): number | null {
  const used = new Set(player.bench.map((unit) => unit.benchSlot));
  for (let slot = 0; slot < 9; slot += 1) {
    if (!used.has(slot)) {
      return slot;
    }
  }
  return null;
}

function firstEmptyBoardHex(player: PlayerState): { q: number; r: number } | null {
  const used = new Set(
    player.board
      .filter((unit) => unit.hex !== null)
      .map((unit) => `${unit.hex?.q},${unit.hex?.r}`),
  );
  for (let r = 0; r < 4; r += 1) {
    for (let q = 0; q < 7; q += 1) {
      if (!used.has(`${q},${r}`)) {
        return { q, r };
      }
    }
  }
  return null;
}

function boardCapacity(level: number): number {
  return Math.max(1, Math.min(level, 10));
}

export function playSimpleLegalOpponents(
  engine: MatchEngine,
  humanPlayerId: string,
  nextSequence: (playerId: string) => number,
  issue: (playerId: string, command: Record<string, unknown>) => boolean,
): void {
  const matchId = engine.getState().matchId;
  for (const opponent of livingOpponents(engine.getState(), humanPlayerId)) {
    let guard = 0;
    while (guard < 16) {
      guard += 1;
      const player = engine.getState().players.find((entry) => entry.playerId === opponent.playerId);
      if (player === undefined || player.eliminated) {
        break;
      }
      const offer = cheapestAffordable(player);
      if (offer === undefined || firstEmptyBench(player) === null) {
        break;
      }
      const accepted = issue(player.playerId, {
        matchId,
        type: "buy_unit",
        shopSlotIndex: offer.slotIndex,
      });
      if (!accepted) {
        break;
      }
    }

    guard = 0;
    while (guard < 16) {
      guard += 1;
      const player = engine.getState().players.find((entry) => entry.playerId === opponent.playerId);
      if (player === undefined) {
        break;
      }
      if (player.board.length >= boardCapacity(player.level)) {
        break;
      }
      const benchUnit = [...player.bench].sort((left, right) => (left.benchSlot ?? 0) - (right.benchSlot ?? 0))[0];
      const hex = firstEmptyBoardHex(player);
      if (benchUnit === undefined || hex === null) {
        break;
      }
      const accepted = issue(player.playerId, {
        matchId,
        type: "move_unit",
        unitInstanceId: benchUnit.instanceId,
        destination: { kind: "board", hex },
      });
      if (!accepted) {
        break;
      }
    }
  }
  void nextSequence;
}
