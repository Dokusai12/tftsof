import {
  chooseCommands,
  playstyleForSlot,
  type AiContentView,
} from "@cinderwell/ai";
import type { MatchEngine } from "@cinderwell/engine";
import type { MatchState, PlayerCommand, PlayerState } from "@cinderwell/protocol";

export const STRATEGIC_AI_LABEL =
  "Seven opponents use packages/ai strategic command play. This is not the finished full-game AI.";

function livingOpponents(match: MatchState, humanPlayerId: string): PlayerState[] {
  return match.players.filter(
    (player) => player.playerId !== humanPlayerId && !player.eliminated && player.controller === "ai",
  );
}

function commandPayload(command: PlayerCommand): Record<string, unknown> {
  switch (command.type) {
    case "ready":
      return { type: "ready" };
    case "buy_unit":
      return { type: "buy_unit", shopSlotIndex: command.shopSlotIndex };
    case "sell_unit":
      return { type: "sell_unit", unitInstanceId: command.unitInstanceId };
    case "move_unit":
      return {
        type: "move_unit",
        unitInstanceId: command.unitInstanceId,
        destination: command.destination,
      };
    case "swap_units":
      return {
        type: "swap_units",
        firstUnitInstanceId: command.firstUnitInstanceId,
        secondUnitInstanceId: command.secondUnitInstanceId,
      };
    case "refresh_shop":
      return { type: "refresh_shop" };
    case "set_shop_lock":
      return { type: "set_shop_lock", locked: command.locked };
    case "buy_experience":
      return { type: "buy_experience" };
    default:
      return { type: command.type };
  }
}

export function playStrategicOpponents(
  engine: MatchEngine,
  humanPlayerId: string,
  seed: string,
  content: AiContentView,
  nextSequence: (playerId: string) => number,
  issue: (playerId: string, command: Record<string, unknown>) => boolean,
): void {
  const players = engine.getState().players;
  for (const opponent of livingOpponents(engine.getState(), humanPlayerId)) {
    const slotIndex = players.findIndex((player) => player.playerId === opponent.playerId);
    let guard = 0;
    while (guard < 64) {
      guard += 1;
      const current = engine.getState().players.find((entry) => entry.playerId === opponent.playerId);
      if (current === undefined || current.eliminated || current.ready) {
        break;
      }
      const commands = chooseCommands({
        match: engine.getState(),
        playerId: opponent.playerId,
        seed,
        sequence: nextSequence(opponent.playerId),
        playstyle: playstyleForSlot(Math.max(0, slotIndex)),
        difficulty: "medium",
        content,
      });
      if (commands.length === 0) {
        break;
      }
      let ready = false;
      for (const command of commands) {
        const accepted = issue(opponent.playerId, commandPayload(command));
        if (!accepted) {
          issue(opponent.playerId, { type: "ready" });
          ready = true;
          break;
        }
        if (command.type === "ready") {
          ready = true;
          break;
        }
      }
      if (ready) {
        break;
      }
    }
    const after = engine.getState().players.find((entry) => entry.playerId === opponent.playerId);
    if (after !== undefined && !after.eliminated && !after.ready) {
      issue(opponent.playerId, { type: "ready" });
    }
  }
}
