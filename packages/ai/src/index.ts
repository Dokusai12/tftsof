import type { MatchState, PlayerCommand, PlayerId } from "@cinderwell/protocol";

export interface AiDecisionRequest {
  readonly match: MatchState;
  readonly playerId: PlayerId;
  readonly seed: string;
}

export class AiNotImplementedError extends Error {
  constructor() {
    super("AI opponents are not implemented in Wave 0.");
    this.name = "AiNotImplementedError";
  }
}

/** AI must emit the same command interface humans use. */
export function chooseCommands(_request: AiDecisionRequest): readonly PlayerCommand[] {
  throw new AiNotImplementedError();
}

export const AI_PACKAGE_STATUS = "stub" as const;
