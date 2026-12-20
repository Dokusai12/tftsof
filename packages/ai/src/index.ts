import {
  playerIdSchema,
  type MatchState,
  type PlayerCommand,
  type PlayerId,
  type PlayerState,
} from "@cinderwell/protocol";

import { readyCommand } from "./commands.js";
import { applyLocalCommand } from "./local-state.js";
import { isCommandLegalInPhase, isPlanningActionPhase } from "./legality.js";
import { decideNextCommand } from "./planner.js";
import {
  DEFAULT_DIFFICULTY,
  DEFAULT_PLAYSTYLE,
  type AiDecisionRequest,
  type AiTurnPlan,
} from "./types.js";

export {
  AI_DIFFICULTIES,
  AI_PLAYSTYLES,
  DEFAULT_DIFFICULTY,
  DEFAULT_PLAYSTYLE,
  type AiContentView,
  type AiDecisionRequest,
  type AiDifficulty,
  type AiPlaystyle,
  type AiTurnPlan,
  type PlaystyleWeights,
} from "./types.js";
export { isCommandLegalInPhase, isPlanningActionPhase, PHASE_LEGAL_COMMANDS } from "./legality.js";
export { playstyleForSlot, PLAYSTYLE_WEIGHTS } from "./playstyles.js";
export { boardStrength, rosterStrength } from "./evaluation.js";
export { AI_ECONOMY_STATUS } from "./economy/index.js";
export { AI_COMPOSITIONS_STATUS } from "./compositions/index.js";
export { AI_POSITIONING_STATUS } from "./positioning/index.js";
export { AI_ITEMS_STATUS } from "./items/index.js";
export { AI_AUGMENTS_STATUS } from "./augments/index.js";

function resolvePlayer(match: MatchState, playerId: PlayerId | string): PlayerState {
  const parsed = playerIdSchema.parse(playerId);
  const player = match.players.find((entry) => entry.playerId === parsed);
  if (player === undefined) {
    throw new Error(`Player '${playerId}' is not in this match.`);
  }
  return player;
}

function cloneMatch(match: MatchState): MatchState {
  return JSON.parse(JSON.stringify(match)) as MatchState;
}

const SHOP_MUTATION_TYPES = new Set(["buy_unit", "refresh_shop"]);

/**
 * Choose the same PlayerCommand values a human client would send.
 * The planner never grants gold, invents shop offers, or changes combat stats.
 */
export function chooseCommands(request: AiDecisionRequest): readonly PlayerCommand[] {
  const playstyle = request.playstyle ?? DEFAULT_PLAYSTYLE;
  const difficulty = request.difficulty ?? DEFAULT_DIFFICULTY;
  const player = resolvePlayer(request.match, request.playerId);

  if (player.eliminated || request.match.phase === "final_results") {
    return [];
  }

  if (request.match.phase === "lobby") {
    if (player.ready) {
      return [];
    }
    return [
      decideNextCommand({
        match: request.match,
        player,
        sequence: request.sequence ?? 0,
        seed: request.seed,
        playstyle,
        difficulty,
        content: request.content,
        step: 0,
      }),
    ];
  }

  if (!isPlanningActionPhase(request.match.phase) || player.ready) {
    return [];
  }

  const commands: PlayerCommand[] = [];
  let working = cloneMatch(request.match);
  let sequence = request.sequence ?? 0;
  const stepBudget = difficulty === "easy" ? 16 : difficulty === "medium" ? 28 : 40;

  for (let step = 0; step < stepBudget; step += 1) {
    const current = resolvePlayer(working, player.playerId);
    if (current.ready) {
      break;
    }
    const command = decideNextCommand({
      match: working,
      player: current,
      sequence,
      seed: request.seed,
      playstyle,
      difficulty,
      content: request.content,
      step,
    });
    if (!isCommandLegalInPhase(working.phase, command.type)) {
      break;
    }
    commands.push(command);
    sequence += 1;
    if (command.type === "ready" || SHOP_MUTATION_TYPES.has(command.type)) {
      break;
    }
    working = applyLocalCommand(working, player.playerId, command, request.content?.champions);
  }

  const last = commands[commands.length - 1];
  if (last === undefined || (last.type !== "ready" && !SHOP_MUTATION_TYPES.has(last.type))) {
    commands.push(readyCommand(working, player.playerId, sequence));
  }

  return commands;
}

export function planAiTurn(request: AiDecisionRequest): AiTurnPlan {
  return {
    commands: chooseCommands(request),
    playstyle: request.playstyle ?? DEFAULT_PLAYSTYLE,
    difficulty: request.difficulty ?? DEFAULT_DIFFICULTY,
  };
}

export function chooseNextCommand(request: AiDecisionRequest): PlayerCommand | null {
  return chooseCommands(request)[0] ?? null;
}

export const AI_PACKAGE_STATUS = "wave1_strategic_opponents" as const;
