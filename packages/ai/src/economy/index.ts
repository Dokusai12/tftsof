import { CINDERWELL_ECONOMY_TABLES } from "@cinderwell/economy";
import { MATCH_ASSUMPTIONS } from "@cinderwell/engine";
import type { MatchState, PlayerState } from "@cinderwell/protocol";

import { interestFromGold } from "../board.js";
import { boardStrength, lobbyAverageBoardStrength } from "../evaluation.js";
import { PLAYSTYLE_WEIGHTS } from "../playstyles.js";
import type { AiContentView, AiDifficulty, AiPlaystyle } from "../types.js";

export interface EconomyIntent {
  readonly interestFloor: number;
  readonly spendGold: boolean;
  readonly buyExperience: boolean;
  readonly reroll: boolean;
  readonly desperate: boolean;
}

export function healthPressure(player: PlayerState): number {
  return Math.max(0, (MATCH_ASSUMPTIONS.startingHealth - player.health) / MATCH_ASSUMPTIONS.startingHealth);
}

export function isBoardBehind(
  match: MatchState,
  player: PlayerState,
  content: AiContentView | undefined,
): boolean {
  const own = boardStrength(player, content);
  const lobby = lobbyAverageBoardStrength(match, player.playerId, content);
  if (lobby <= 0) {
    return player.board.length < Math.min(player.level, 3);
  }
  return own < lobby * 0.9;
}

export function chooseEconomyIntent(input: {
  readonly match: MatchState;
  readonly player: PlayerState;
  readonly playstyle: AiPlaystyle;
  readonly difficulty: AiDifficulty;
  readonly content: AiContentView | undefined;
}): EconomyIntent {
  const { match, player, playstyle, difficulty, content } = input;
  const weights = PLAYSTYLE_WEIGHTS[playstyle];
  const pressure = healthPressure(player) * weights.healthPressure;
  const behind = isBoardBehind(match, player, content);
  const desperate = player.health <= 40 || (behind && player.health <= 60);
  const interest = interestFromGold(player.gold);

  let interestFloor = 0;
  if (!desperate) {
    if (playstyle === "economy_leveling") {
      interestFloor = player.gold >= 50 ? 50 : player.gold >= 20 ? 20 : player.gold >= 10 ? 10 : 0;
    } else if (playstyle === "reroll") {
      interestFloor = player.gold >= 30 ? 20 : player.gold >= 20 ? 10 : 0;
    } else if (pressure < 0.25 && !behind) {
      interestFloor = player.gold >= 50 ? 50 : player.gold >= 30 ? 30 : player.gold >= 10 ? 10 : 0;
    } else if (player.gold >= 20) {
      interestFloor = 10;
    }
  }

  if (difficulty === "easy" && !desperate) {
    interestFloor = Math.min(interestFloor, 10);
  }

  const canLevel =
    player.level < MATCH_ASSUMPTIONS.maxLevel && player.gold >= MATCH_ASSUMPTIONS.buyExperienceGold;
  const goldAfterXp = player.gold - MATCH_ASSUMPTIONS.buyExperienceGold;
  const lobbyLevel =
    match.players
      .filter((entry) => !entry.eliminated)
      .reduce((sum, entry) => sum + entry.level, 0) / Math.max(1, match.activePlayerIds.length);

  let buyExperience = false;
  if (canLevel) {
    if (playstyle === "economy_leveling") {
      buyExperience =
        desperate ||
        player.level + 1 < lobbyLevel ||
        goldAfterXp >= interestFloor ||
        (player.board.length >= player.level && player.bench.length > 0 && goldAfterXp >= Math.max(0, interestFloor - 10));
    } else if (playstyle === "reroll") {
      buyExperience = player.level < 4 || (desperate && player.level < 6);
    } else {
      buyExperience =
        desperate ||
        player.level < lobbyLevel ||
        (player.board.length >= player.level && goldAfterXp >= interestFloor) ||
        player.level < 4;
    }
    if (difficulty === "easy" && !desperate && interestFromGold(goldAfterXp) < interest) {
      buyExperience = player.level < 3;
    }
    if (playstyle === "reroll" && player.level >= 4 && !desperate) {
      buyExperience = false;
    }
  }

  const rerollCost = CINDERWELL_ECONOMY_TABLES.rerollCost.value;
  const canReroll =
    !player.shop.locked &&
    (player.shop.freeRerolls > 0 || player.gold >= rerollCost) &&
    player.gold - (player.shop.freeRerolls > 0 ? 0 : rerollCost) >= (desperate ? 0 : Math.max(0, interestFloor - 10));

  let reroll = false;
  if (canReroll) {
    if (playstyle === "reroll") {
      reroll = player.board.length > 0 && (desperate || player.gold >= 2 || player.shop.freeRerolls > 0);
    } else if (playstyle === "economy_leveling") {
      reroll = desperate && player.gold >= rerollCost;
    } else {
      reroll = desperate || (behind && player.gold >= 16) || player.gold >= 50;
    }
    if (difficulty === "easy") {
      reroll = reroll && (desperate || player.shop.freeRerolls > 0);
    }
    if (weights.reroll < 0.5 && !desperate) {
      reroll = false;
    }
  }

  const spendGold = desperate || behind || interestFloor === 0 || player.gold - interestFloor >= 1;

  return {
    interestFloor,
    spendGold,
    buyExperience,
    reroll,
    desperate,
  };
}

export const AI_ECONOMY_STATUS = "implemented" as const;
