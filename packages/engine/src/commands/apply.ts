import {
  commandIdSchema,
  playerCommandSchema,
  type CommandAck,
  type PlayerCommand,
} from "@cinderwell/protocol";

import type { MatchEngine } from "../match/engine.js";
import { COMMAND_REASONS } from "./reasons.js";

export function parsePlayerCommand(raw: unknown): PlayerCommand {
  return playerCommandSchema.parse(raw);
}

export class EngineNotImplementedError extends Error {
  constructor(system: string) {
    super(`${system} is not implemented in Wave 0.`);
    this.name = "EngineNotImplementedError";
  }
}

export function applyPlayerCommand(engine: MatchEngine, raw: unknown): CommandAck {
  if (engine === undefined || engine === null) {
    const commandId = commandIdSchema.parse("invalid-command");
    return {
      commandId,
      sequence: 0,
      accepted: false,
      reason: COMMAND_REASONS.invalid,
    };
  }
  return engine.applyCommand(raw);
}
