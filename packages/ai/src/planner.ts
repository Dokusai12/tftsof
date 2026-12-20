import { CINDERWELL_ECONOMY_TABLES } from "@cinderwell/economy";
import { MATCH_ASSUMPTIONS, type SeededRng } from "@cinderwell/engine";
import type { MatchState, PlayerCommand, PlayerState, ShopOffer, UnitInstance } from "@cinderwell/protocol";

import { boardCapacity, firstEmptyBenchSlot, interestFromGold } from "./board.js";
import {
  buyExperienceCommand,
  buyUnitCommand,
  moveUnitCommand,
  readyCommand,
  refreshShopCommand,
  sellUnitCommand,
  setShopLockCommand,
} from "./commands.js";
import { compositionBuyBonus } from "./compositions/index.js";
import { chooseEconomyIntent } from "./economy/index.js";
import {
  affordableOffers,
  championCost,
  completesUpgrade,
  copiesOwned,
  remainingPoolCopies,
  traitScore,
  unitPower,
  unsoldOffers,
} from "./evaluation.js";
import { isPlanningActionPhase } from "./legality.js";
import { chooseDeployHex, nextReposition } from "./positioning/index.js";
import { createAiRng, decisionSeed } from "./rng.js";
import type { AiContentView, AiDifficulty, AiPlaystyle } from "./types.js";

export interface PlannerContext {
  readonly match: MatchState;
  readonly player: PlayerState;
  readonly sequence: number;
  readonly seed: string;
  readonly playstyle: AiPlaystyle;
  readonly difficulty: AiDifficulty;
  readonly content: AiContentView | undefined;
  readonly step: number;
}

function rngFor(context: PlannerContext): SeededRng {
  return createAiRng(
    decisionSeed({
      seed: context.seed,
      playerId: context.player.playerId,
      roundIndex: context.match.clock.roundIndex,
      sequence: context.sequence,
      playstyle: context.playstyle,
      difficulty: context.difficulty,
      step: context.step,
    }),
  );
}

function offerScore(context: PlannerContext, offer: ShopOffer): number {
  if (offer.championId === null || offer.cost === null) {
    return Number.NEGATIVE_INFINITY;
  }
  const { player, match, content, playstyle, difficulty } = context;
  const cost = offer.cost;
  const upgrade = completesUpgrade(player, offer.championId);
  const copies = copiesOwned(player, offer.championId);
  const remaining = remainingPoolCopies(match, offer.championId);
  const costValue = championCost(content, offer.championId, cost);
  let score = costValue * 6 + copies * 5 + traitScore(player, content, offer.championId);
  score += compositionBuyBonus(player, offer.championId, playstyle);
  if (upgrade) {
    score += 40;
  }
  if (remaining <= 2 && copies === 0) {
    score -= 6;
  }
  if (playstyle === "economy_leveling") {
    score += costValue * 3;
  }
  if (playstyle === "reroll" && costValue >= 4 && player.level < 7 && !upgrade) {
    score -= 8;
  }
  if (difficulty === "easy") {
    score += rngFor(context).nextInt(12);
  } else if (difficulty === "medium") {
    score += rngFor(context).nextInt(4);
  }
  return score;
}

function bestAffordableOffer(context: PlannerContext): ShopOffer | undefined {
  const offers = affordableOffers(context.player);
  if (offers.length === 0) {
    return undefined;
  }
  return [...offers].sort((left, right) => {
    const delta = offerScore(context, right) - offerScore(context, left);
    if (delta !== 0) {
      return delta;
    }
    return left.slotIndex - right.slotIndex;
  })[0];
}

function canBuyOffer(player: PlayerState, offer: ShopOffer): boolean {
  if (offer.championId === null || offer.cost === null || offer.sold) {
    return false;
  }
  if (player.gold < offer.cost) {
    return false;
  }
  if (firstEmptyBenchSlot(player) !== null) {
    return true;
  }
  return completesUpgrade(player, offer.championId);
}

function weakestSellCandidate(player: PlayerState, content: AiContentView | undefined): UnitInstance | undefined {
  const bench = [...player.bench].sort(
    (left, right) =>
      unitPower(left, content) - unitPower(right, content) || left.instanceId.localeCompare(right.instanceId),
  );
  return bench.find((unit) => copiesOwned(player, unit.championId) < 3 && unit.starLevel === 1) ?? bench[0];
}

function shouldKeepInterest(
  player: PlayerState,
  cost: number,
  interestFloor: number,
  desperate: boolean,
  upgrade: boolean,
): boolean {
  if (desperate || upgrade) {
    return true;
  }
  return player.gold - cost >= interestFloor;
}

function strongestBenchUnit(player: PlayerState, content: AiContentView | undefined): UnitInstance | undefined {
  return [...player.bench].sort(
    (left, right) =>
      unitPower(right, content) - unitPower(left, content) || left.instanceId.localeCompare(right.instanceId),
  )[0];
}

function maybeEasySkip(context: PlannerContext, chanceOutOfTen: number): boolean {
  if (context.difficulty !== "easy") {
    return false;
  }
  return rngFor(context).nextInt(10) < chanceOutOfTen;
}

export function decideNextCommand(context: PlannerContext): PlayerCommand {
  const { match, player, sequence, playstyle, difficulty, content } = context;

  if (match.phase === "lobby") {
    return readyCommand(match, player.playerId, sequence);
  }

  if (!isPlanningActionPhase(match.phase) || player.eliminated || player.ready) {
    return readyCommand(match, player.playerId, sequence);
  }

  const intent = chooseEconomyIntent({ match, player, playstyle, difficulty, content });

  const benchUnit = strongestBenchUnit(player, content);
  if (benchUnit !== undefined && player.board.length < boardCapacity(player.level)) {
    const hex = chooseDeployHex(player, benchUnit, content, difficulty);
    if (hex !== null) {
      return moveUnitCommand(match, player.playerId, sequence, benchUnit.instanceId, {
        kind: "board",
        hex,
      });
    }
  }

  if (player.board.length > boardCapacity(player.level)) {
    const extra = [...player.board].sort(
      (left, right) => unitPower(left, content) - unitPower(right, content),
    )[0];
    const benchSlot = firstEmptyBenchSlot(player);
    if (extra !== undefined && benchSlot !== null) {
      return moveUnitCommand(match, player.playerId, sequence, extra.instanceId, {
        kind: "bench",
        benchSlot,
      });
    }
  }

  const reposition = nextReposition(player, content, difficulty);
  if (reposition !== null) {
    return moveUnitCommand(match, player.playerId, sequence, reposition.unit.instanceId, {
      kind: "board",
      hex: reposition.hex,
    });
  }

  const offer = bestAffordableOffer(context);
  if (offer !== undefined && offer.championId !== null && offer.cost !== null && canBuyOffer(player, offer)) {
    const upgrade = completesUpgrade(player, offer.championId);
    const score = offerScore(context, offer);
    const threshold = difficulty === "easy" ? 8 : difficulty === "medium" ? 12 : 14;
    const keep = shouldKeepInterest(player, offer.cost, intent.interestFloor, intent.desperate, upgrade);
    const wantsBoard = player.board.length < boardCapacity(player.level);
    const ownedCopies = copiesOwned(player, offer.championId);
    const rerollReserve =
      playstyle === "reroll" && player.board.length > 0 && !upgrade && ownedCopies === 0
        ? CINDERWELL_ECONOMY_TABLES.rerollCost.value
        : 0;
    const playstyleWantsOffer =
      playstyle === "economy_leveling"
        ? upgrade || wantsBoard || offer.cost >= 3 || intent.desperate
        : playstyle === "reroll"
          ? upgrade || wantsBoard || ownedCopies > 0 || (intent.desperate && player.gold >= offer.cost)
          : upgrade || wantsBoard || score >= threshold || intent.desperate;
    if (
      playstyleWantsOffer &&
      keep &&
      intent.spendGold &&
      player.gold - offer.cost >= rerollReserve &&
      (upgrade || wantsBoard || score >= threshold || intent.desperate)
    ) {
      if (!(maybeEasySkip(context, 2) && !upgrade && !wantsBoard)) {
        return buyUnitCommand(match, player.playerId, sequence, offer.slotIndex);
      }
    }
  }

  const boardReady = player.board.length > 0;
  if (boardReady && intent.buyExperience && !maybeEasySkip(context, 3)) {
    const goldAfter = player.gold - MATCH_ASSUMPTIONS.buyExperienceGold;
    const fillsLevel =
      playstyle === "economy_leveling" ||
      player.level < 4 ||
      player.board.length >= player.level ||
      intent.desperate;
    if (
      fillsLevel &&
      (intent.desperate || goldAfter >= intent.interestFloor || playstyle !== "economy_leveling" || player.level < 4)
    ) {
      return buyExperienceCommand(match, player.playerId, sequence);
    }
  }

  if (
    firstEmptyBenchSlot(player) === null &&
    unsoldOffers(player).some((entry) => entry.championId !== null && completesUpgrade(player, entry.championId) === false) &&
    content !== undefined
  ) {
    const sell = weakestSellCandidate(player, content);
    const needed = unsoldOffers(player).find(
      (entry) =>
        entry.championId !== null &&
        entry.cost !== null &&
        (completesUpgrade(player, entry.championId) || copiesOwned(player, entry.championId) > 0),
    );
    if (sell !== undefined && needed !== undefined) {
      return sellUnitCommand(match, player.playerId, sequence, sell.instanceId);
    }
  }

  const holdOffer = unsoldOffers(player).find((entry) => {
    if (entry.championId === null || entry.cost === null) {
      return false;
    }
    return completesUpgrade(player, entry.championId) || copiesOwned(player, entry.championId) >= 1;
  });
  const holdCost = holdOffer?.cost ?? null;
  const shouldHold =
    holdOffer !== undefined && holdCost !== null && holdCost > player.gold && !intent.reroll && !intent.desperate;

  if (shouldHold && !player.shop.locked) {
    return setShopLockCommand(match, player.playerId, sequence, true);
  }

  if (intent.reroll) {
    if (player.shop.locked) {
      return setShopLockCommand(match, player.playerId, sequence, false);
    }
    const rerollCost = player.shop.freeRerolls > 0 ? 0 : CINDERWELL_ECONOMY_TABLES.rerollCost.value;
    const goldAfter = player.gold - rerollCost;
    if (
      goldAfter >= 0 &&
      (intent.desperate || goldAfter >= Math.max(0, intent.interestFloor - 10) || playstyle === "reroll")
    ) {
      if (
        interestFromGold(goldAfter) + 1 >= interestFromGold(player.gold) ||
        intent.desperate ||
        playstyle !== "economy_leveling"
      ) {
        return refreshShopCommand(match, player.playerId, sequence);
      }
    }
  }

  if (player.shop.locked && !shouldHold) {
    return setShopLockCommand(match, player.playerId, sequence, false);
  }

  return readyCommand(match, player.playerId, sequence);
}
