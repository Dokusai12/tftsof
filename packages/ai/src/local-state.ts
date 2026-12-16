import type { ChampionDefinition } from "@cinderwell/content";
import { buyExperience, buyShopOffer, combineStarUpgrades, sellOwnedUnit, setShopLock } from "@cinderwell/economy";
import type { MatchState, PlayerCommand, PlayerState, UnitInstance } from "@cinderwell/protocol";

import {
  benchOccupant,
  boardCapacity,
  boardOccupant,
  firstEmptyBenchSlot,
  findOwnedUnit,
  isBenchSlot,
  isBoardHex,
} from "./board.js";

function replacePlayer(match: MatchState, player: PlayerState): MatchState {
  return {
    ...match,
    players: match.players.map((entry) => (entry.playerId === player.playerId ? player : entry)),
  };
}

function requirePlayer(match: MatchState, playerId: string): PlayerState {
  const player = match.players.find((entry) => entry.playerId === playerId);
  if (player === undefined) {
    throw new Error(`AI local state is missing player '${playerId}'.`);
  }
  return player;
}

function relocate(unit: UnitInstance, destination: UnitInstance): UnitInstance {
  return {
    ...unit,
    location: destination.location,
    hex: destination.hex === null ? null : { q: destination.hex.q, r: destination.hex.r },
    benchSlot: destination.benchSlot,
  };
}

export function applyLocalCommand(
  match: MatchState,
  playerId: string,
  command: PlayerCommand,
  champions: readonly ChampionDefinition[] | undefined,
): MatchState {
  const player = requirePlayer(match, playerId);

  switch (command.type) {
    case "ready":
      return replacePlayer(match, { ...player, ready: true });
    case "set_shop_lock":
      return replacePlayer(match, setShopLock(player, command.locked));
    case "buy_experience": {
      const bought = buyExperience(player);
      if (!bought.ok) {
        throw new Error(bought.reason);
      }
      return replacePlayer(match, bought.value);
    }
    case "buy_unit": {
      if (champions === undefined) {
        return applyFallbackBuy(match, player, command.shopSlotIndex);
      }
      const bought = buyShopOffer({
        player,
        pool: match.sharedPool,
        champions,
        shopSlotIndex: command.shopSlotIndex,
        unitInstanceId: `ai-local-${playerId}-${command.shopSlotIndex}-${String(command.sequence)}`,
      });
      if (!bought.ok) {
        throw new Error(bought.reason);
      }
      return {
        ...replacePlayer(match, bought.value.player),
        sharedPool: bought.value.pool,
      };
    }
    case "sell_unit": {
      if (champions === undefined) {
        throw new Error("Local sell requires champion definitions.");
      }
      const sold = sellOwnedUnit({
        player,
        pool: match.sharedPool,
        champions,
        unitInstanceId: command.unitInstanceId,
      });
      if (!sold.ok) {
        throw new Error(sold.reason);
      }
      return {
        ...replacePlayer(match, {
          ...sold.value.player,
          itemBench: [...sold.value.player.itemBench, ...sold.value.returnedItemIds],
        }),
        sharedPool: sold.value.pool,
      };
    }
    case "move_unit":
      return replacePlayer(match, applyMove(player, command));
    case "swap_units":
      return replacePlayer(match, applySwap(player, command.firstUnitInstanceId, command.secondUnitInstanceId));
    case "refresh_shop":
    case "equip_item":
    case "unequip_item":
    case "select_augment":
    case "draft_pick":
    case "choose_encounter_option":
      throw new Error(`AI local planner cannot simulate '${command.type}'.`);
  }
}

function applyFallbackBuy(match: MatchState, player: PlayerState, shopSlotIndex: number): MatchState {
  const offer = player.shop.offers.find((entry) => entry.slotIndex === shopSlotIndex);
  if (offer === undefined || offer.sold || offer.championId === null || offer.cost === null) {
    throw new Error("Fallback buy requires a live shop offer.");
  }
  const benchSlot = firstEmptyBenchSlot(player);
  if (benchSlot === null) {
    throw new Error("Bench is full.");
  }
  const unit: UnitInstance = {
    instanceId: `ai-local-${player.playerId}-${String(shopSlotIndex)}` as UnitInstance["instanceId"],
    championId: offer.championId,
    starLevel: 1,
    location: "bench",
    hex: null,
    benchSlot,
    itemIds: [],
    ownerId: player.playerId,
  };
  const nextPlayer = combineStarUpgrades({
    ...player,
    gold: player.gold - offer.cost,
    bench: [...player.bench, unit],
    shop: {
      ...player.shop,
      offers: player.shop.offers.map((entry) =>
        entry.slotIndex === shopSlotIndex
          ? { slotIndex: entry.slotIndex, championId: null, cost: null, sold: true }
          : entry,
      ),
    },
  }).player;
  return replacePlayer(match, nextPlayer);
}

function applyMove(
  player: PlayerState,
  command: Extract<PlayerCommand, { type: "move_unit" }>,
): PlayerState {
  const unit = findOwnedUnit(player, command.unitInstanceId);
  if (unit === undefined) {
    throw new Error("Local move missed a unit.");
  }
  const without: PlayerState = {
    ...player,
    board: player.board.filter((entry) => entry.instanceId !== unit.instanceId),
    bench: player.bench.filter((entry) => entry.instanceId !== unit.instanceId),
  };
  if (command.destination.kind === "board") {
    if (!isBoardHex(command.destination.hex)) {
      throw new Error("Local move used an illegal hex.");
    }
    if (boardOccupant(without, command.destination.hex) !== undefined) {
      throw new Error("Local move destination is occupied.");
    }
    if (unit.location !== "board" && without.board.length >= boardCapacity(player.level)) {
      throw new Error("Local board is at capacity.");
    }
    const moved: UnitInstance = {
      ...unit,
      location: "board",
      hex: { q: command.destination.hex.q, r: command.destination.hex.r },
      benchSlot: null,
    };
    return { ...without, board: [...without.board, moved] };
  }
  if (!isBenchSlot(command.destination.benchSlot) || benchOccupant(without, command.destination.benchSlot) !== undefined) {
    throw new Error("Local bench destination is illegal.");
  }
  const moved: UnitInstance = {
    ...unit,
    location: "bench",
    hex: null,
    benchSlot: command.destination.benchSlot,
  };
  return { ...without, bench: [...without.bench, moved] };
}

function applySwap(player: PlayerState, firstId: string, secondId: string): PlayerState {
  const first = findOwnedUnit(player, firstId);
  const second = findOwnedUnit(player, secondId);
  if (first === undefined || second === undefined) {
    throw new Error("Local swap missed a unit.");
  }
  const relocatedFirst = relocate(first, second);
  const relocatedSecond = relocate(second, first);
  const board = player.board.filter(
    (unit) => unit.instanceId !== first.instanceId && unit.instanceId !== second.instanceId,
  );
  const bench = player.bench.filter(
    (unit) => unit.instanceId !== first.instanceId && unit.instanceId !== second.instanceId,
  );
  for (const unit of [relocatedFirst, relocatedSecond]) {
    if (unit.location === "board") {
      board.push(unit);
    } else {
      bench.push(unit);
    }
  }
  return { ...player, board, bench };
}
