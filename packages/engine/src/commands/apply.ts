import { playerCommandSchema, type CommandAck, type PlayerCommand } from "@cinderwell/protocol";

export function parsePlayerCommand(raw: unknown): PlayerCommand {
  return playerCommandSchema.parse(raw);
}

export class EngineNotImplementedError extends Error {
  constructor(system: string) {
    super(`${system} is not implemented in Wave 0.`);
    this.name = "EngineNotImplementedError";
  }
}

export function applyPlayerCommand(_command: PlayerCommand): CommandAck {
  throw new EngineNotImplementedError("Match command application");
}
