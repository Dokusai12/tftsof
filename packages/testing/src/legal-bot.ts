import {
  playerCommandSchema,
  type MatchState,
  type PlayerCommand,
  type PlayerId,
  type PlayerState,
  type UnitInstance,
} from "@cinderwell/protocol";

/**
 * Local legal fallback bots for headless matches.
 *
 * `packages/ai` on this branch is a Wave 0 stub that throws. These bots emit
 * the same `PlayerCommand` interface humans use. They are not intelligent
 * opponents: they buy affordable shop offers, deploy up to the board cap, and
 * ready. They never call `Math.random`.
 */

export const HEADLESS_BOARD_COLUMNS = 7;
export const HEADLESS_DEPLOYMENT_ROWS = 4;
export const HEADLESS_BENCH_SLOTS = 9;
export const HEADLESS_MAX_LEVEL = 10;

export interface LegalBotHost {
  getState(): MatchState;
  applyCommand(command: unknown): { readonly accepted: boolean; readonly reason: string | null };
}

export interface CommandCursor {
  readonly sequences: Map<string, number>;
  nextCommandSerial: number;
}

export function createCommandCursor(playerIds: readonly string[]): CommandCursor {
  return {
    sequences: new Map(playerIds.map((playerId) => [playerId, 0])),
    nextCommandSerial: 0,
  };
}

export function boardCapacity(level: number): number {
  return Math.max(1, Math.min(level, HEADLESS_MAX_LEVEL));
}

function firstEmptyBenchSlot(player: PlayerState): number | null {
  for (let slot = 0; slot < HEADLESS_BENCH_SLOTS; slot += 1) {
    if (!player.bench.some((unit) => unit.benchSlot === slot)) {
      return slot;
    }
  }
  return null;
}

function firstEmptyBoardHex(player: PlayerState): { q: number; r: number } | null {
  for (let r = 0; r < HEADLESS_DEPLOYMENT_ROWS; r += 1) {
    for (let q = 0; q < HEADLESS_BOARD_COLUMNS; q += 1) {
      const occupied = player.board.some((unit) => unit.hex !== null && unit.hex.q === q && unit.hex.r === r);
      if (!occupied) {
        return { q, r };
      }
    }
  }
  return null;
}

function cheapestAffordableOffer(player: PlayerState): PlayerState["shop"]["offers"][number] | undefined {
  const affordable = player.shop.offers.filter(
    (offer) =>
      !offer.sold && offer.championId !== null && offer.cost !== null && offer.cost <= player.gold,
  );
  affordable.sort((left, right) => {
    const costDelta = (left.cost ?? 0) - (right.cost ?? 0);
    if (costDelta !== 0) {
      return costDelta;
    }
    return left.slotIndex - right.slotIndex;
  });
  return affordable[0];
}

function ownedUnits(player: PlayerState): readonly UnitInstance[] {
  return [...player.board, ...player.bench];
}

function requirePlayer(state: MatchState, playerId: PlayerId): PlayerState {
  const player = state.players.find((entry) => entry.playerId === playerId);
  if (player === undefined) {
    throw new Error(`Headless bot cannot find player '${playerId}'.`);
  }
  return player;
}

function issue(
  host: LegalBotHost,
  cursor: CommandCursor,
  playerId: PlayerId,
  body: Record<string, unknown>,
): boolean {
  const sequence = cursor.sequences.get(playerId) ?? 0;
  cursor.nextCommandSerial += 1;
  const command = playerCommandSchema.parse({
    commandId: `bot-${cursor.nextCommandSerial}`,
    matchId: host.getState().matchId,
    playerId,
    sequence,
    ...body,
  }) as PlayerCommand;
  const ack = host.applyCommand(command);
  if (!ack.accepted) {
    return false;
  }
  cursor.sequences.set(playerId, sequence + 1);
  return true;
}

export function playLegalPlanningTurn(
  host: LegalBotHost,
  playerId: PlayerId,
  cursor: CommandCursor,
): void {
  const start = host.getState();
  const planningRound = start.clock.roundIndex;
  const maxActions = 48;
  for (let action = 0; action < maxActions; action += 1) {
    const state = host.getState();
    if (state.phase !== "planning" || state.clock.roundIndex !== planningRound) {
      return;
    }
    const player = requirePlayer(state, playerId);
    if (player.eliminated || player.ready) {
      return;
    }

    const capacity = boardCapacity(player.level);
    const undeployed = player.bench.find((unit) => unit.location === "bench");
    if (undeployed !== undefined && player.board.length < capacity) {
      const hex = firstEmptyBoardHex(player);
      if (hex === null) {
        break;
      }
      const moved = issue(host, cursor, playerId, {
        type: "move_unit",
        unitInstanceId: undeployed.instanceId,
        destination: { kind: "board", hex },
      });
      if (!moved) {
        break;
      }
      continue;
    }

    const canBuy =
      firstEmptyBenchSlot(player) !== null &&
      player.board.length + player.bench.length < capacity + HEADLESS_BENCH_SLOTS;
    if (canBuy) {
      const offer = cheapestAffordableOffer(player);
      if (offer !== undefined) {
        const bought = issue(host, cursor, playerId, {
          type: "buy_unit",
          shopSlotIndex: offer.slotIndex,
        });
        if (!bought) {
          break;
        }
        continue;
      }
    }

    if (player.board.length > capacity) {
      const extra = player.board[player.board.length - 1];
      const benchSlot = firstEmptyBenchSlot(player);
      if (extra !== undefined && benchSlot !== null) {
        const benched = issue(host, cursor, playerId, {
          type: "move_unit",
          unitInstanceId: extra.instanceId,
          destination: { kind: "bench", benchSlot },
        });
        if (benched) {
          continue;
        }
      }
    }

    break;
  }

  const after = host.getState();
  if (after.phase !== "planning" || after.clock.roundIndex !== planningRound) {
    return;
  }
  const player = requirePlayer(after, playerId);
  if (!player.eliminated && !player.ready) {
    const readied = issue(host, cursor, playerId, { type: "ready" });
    if (!readied) {
      throw new Error(
        `Legal fallback bot could not ready player '${playerId}' (owned units: ${ownedUnits(player).length}).`,
      );
    }
  }
}

export function readyLivingPlayersInLobby(host: LegalBotHost, cursor: CommandCursor): void {
  const state = host.getState();
  if (state.phase !== "lobby") {
    return;
  }
  for (const player of state.players) {
    if (player.eliminated || player.ready) {
      continue;
    }
    const accepted = issue(host, cursor, player.playerId, { type: "ready" });
    if (!accepted) {
      throw new Error(`Legal fallback bot could not ready '${player.playerId}' in lobby.`);
    }
  }
}
