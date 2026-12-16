import {
  INTERNAL_SLICE_BASE_STATS,
  INTERNAL_SLICE_CHAMPIONS,
  INTERNAL_SLICE_PACK,
  INTERNAL_SLICE_PACK_ID,
  createMatchEngine,
  type MatchEngine,
} from "@cinderwell/engine";
import type { MatchPhase, PlayerCommand } from "@cinderwell/protocol";

import {
  chooseCommands,
  isCommandLegalInPhase,
  playstyleForSlot,
  type AiContentView,
  type AiDifficulty,
  type AiPlaystyle,
} from "../src/index.js";

export const AI_TEST_CONTENT: AiContentView = {
  champions: INTERNAL_SLICE_CHAMPIONS,
  combatStatsByChampionId: INTERNAL_SLICE_BASE_STATS,
};

export function createAiMatch(seed: string): MatchEngine {
  return createMatchEngine({
    seed,
    matchId: `ai-${seed}`,
    contentPackId: INTERNAL_SLICE_PACK_ID,
    contentPack: INTERNAL_SLICE_PACK,
    combatStatsByChampionId: INTERNAL_SLICE_BASE_STATS,
  });
}

export interface AppliedAiCommand {
  readonly command: PlayerCommand;
  readonly phase: MatchPhase;
}

export interface DriveOptions {
  readonly seed: string;
  readonly difficulty?: AiDifficulty;
  readonly playstyles?: readonly AiPlaystyle[];
  readonly maxPlanningPhases?: number;
}

function playstyleForPlayer(index: number, playstyles: readonly AiPlaystyle[] | undefined): AiPlaystyle {
  return playstyles?.[index] ?? playstyleForSlot(index);
}

export function applyAiCommandsForPhase(
  engine: MatchEngine,
  options: DriveOptions,
  sequences: Map<string, number>,
): AppliedAiCommand[] {
  const applied: AppliedAiCommand[] = [];
  const state = engine.getState();
  for (const [index, player] of state.players.entries()) {
    if (player.eliminated || player.ready) {
      continue;
    }
    const commands = chooseCommands({
      match: engine.getState(),
      playerId: player.playerId,
      seed: options.seed,
      sequence: sequences.get(player.playerId) ?? 0,
      playstyle: playstyleForPlayer(index, options.playstyles),
      difficulty: options.difficulty ?? "medium",
      content: AI_TEST_CONTENT,
    });
    if (commands.length === 0) {
      throw new Error(`AI returned no commands for ${player.playerId} in ${engine.getState().phase}.`);
    }
    for (const command of commands) {
      const phase = engine.getState().phase;
      if (!isCommandLegalInPhase(phase, command.type)) {
        throw new Error(`AI issued '${command.type}' during phase '${phase}'.`);
      }
      const ack = engine.applyCommand(command);
      if (!ack.accepted) {
        throw new Error(`AI command '${command.type}' was rejected: ${ack.reason ?? "unknown"}`);
      }
      sequences.set(player.playerId, (sequences.get(player.playerId) ?? 0) + 1);
      applied.push({ command, phase });
    }
  }
  return applied;
}

export function driveAiMatch(options: DriveOptions): {
  readonly engine: MatchEngine;
  readonly commands: AppliedAiCommand[];
} {
  const engine = createAiMatch(options.seed);
  const sequences = new Map<string, number>();
  const commands: AppliedAiCommand[] = [];
  const maxPlanningPhases = options.maxPlanningPhases ?? 6;

  commands.push(...applyAiCommandsForPhase(engine, options, sequences));
  engine.runUntilBlocked();

  let planningPhases = 0;
  let guard = 0;
  while (engine.getState().phase !== "final_results" && planningPhases < maxPlanningPhases) {
    guard += 1;
    if (guard > 400) {
      throw new Error("AI match driver exceeded its step budget.");
    }
    engine.runUntilBlocked();
    const phase = engine.getState().phase;
    if (phase === "final_results") {
      break;
    }
    if (phase !== "planning" && phase !== "lobby") {
      throw new Error(`AI driver stalled in phase '${phase}'.`);
    }
    commands.push(...applyAiCommandsForPhase(engine, options, sequences));
    if (phase === "planning") {
      planningPhases += 1;
    }
    engine.runUntilBlocked();
  }

  return { engine, commands };
}
