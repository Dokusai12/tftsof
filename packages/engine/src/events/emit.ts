import type {
  EventOwner,
  EventPriority,
  GameEvent,
  MatchPhase,
  MatchState,
  PlayerId,
} from "@cinderwell/protocol";

import { asEventId } from "../ids.js";

export interface EventDraft {
  readonly type: GameEvent["type"];
  readonly priority?: EventPriority;
  readonly owner?: EventOwner;
  readonly sourceEventId?: GameEvent["sourceEventId"];
  readonly tick?: number | null;
  readonly payload: GameEvent["payload"];
}

export function nextEvent(
  match: MatchState,
  sequence: number,
  draft: EventDraft,
): GameEvent {
  const base = {
    eventId: asEventId(`evt-${sequence}`),
    matchId: match.matchId,
    sequence,
    tick: draft.tick ?? null,
    phase: match.phase,
    priority: draft.priority ?? "normal",
    owner: draft.owner ?? { kind: "match" as const },
    sourceEventId: draft.sourceEventId ?? null,
  };

  switch (draft.type) {
    case "match_created":
      return { ...base, type: "match_created", payload: draft.payload as { seed: string } };
    case "phase_changed":
      return {
        ...base,
        type: "phase_changed",
        payload: draft.payload as { from: MatchPhase; to: MatchPhase },
      };
    case "command_applied":
      return {
        ...base,
        type: "command_applied",
        payload: draft.payload as { playerId: PlayerId; commandType: string },
      };
    case "command_rejected":
      return {
        ...base,
        type: "command_rejected",
        payload: draft.payload as { playerId: PlayerId; commandType: string; reason: string },
      };
    case "combat_started":
      return {
        ...base,
        type: "combat_started",
        payload: draft.payload as { attackerId: PlayerId; defenderId: PlayerId; seed: string },
      };
    case "combat_ended":
      return {
        ...base,
        type: "combat_ended",
        payload: draft.payload as {
          winnerId: PlayerId | null;
          durationTicks: number;
          stateHash: string;
        },
      };
    case "player_eliminated":
      return {
        ...base,
        type: "player_eliminated",
        payload: draft.payload as { playerId: PlayerId; placement: number },
      };
    case "match_completed":
      return {
        ...base,
        type: "match_completed",
        payload: {
          placements: [
            ...(
              draft.payload as {
                placements: readonly { playerId: PlayerId; placement: number }[];
              }
            ).placements,
          ],
        },
      };
  }
}
