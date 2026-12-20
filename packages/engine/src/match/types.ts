import type { ChampionDefinition, ContentPack } from "@cinderwell/content";
import type {
  ChampionCombatStats,
  GameEvent,
  MatchState,
  PlayerCommand,
  PlayerId,
} from "@cinderwell/protocol";
import type { CombatResult } from "@cinderwell/combat";

import type { PendingCombat } from "../combat/handoff.js";
import type { CreatePlayerRequest } from "../player/create-player.js";
import type { RoundKind } from "../rounds/schedule.js";
import type {
  OpeningEncounterSession,
  PlayerProgressionState,
  SharedDraftSession,
} from "../progression/types.js";

export const ENGINE_SAVE_VERSION = 3 as const;

export interface CreateMatchRequest {
  readonly seed: string;
  readonly contentPackId: string;
  readonly matchId?: string;
  readonly players?: readonly CreatePlayerRequest[];
  readonly contentPack?: ContentPack;
  readonly combatStatsByChampionId?: Readonly<Record<string, ChampionCombatStats>>;
}

export interface PlayerCursor {
  readonly nextSequence: number;
}

export type EngineAction =
  | { readonly kind: "command"; readonly command: PlayerCommand }
  | { readonly kind: "start_from_lobby" }
  | { readonly kind: "end_planning" }
  | { readonly kind: "skip_opening_encounter" }
  | { readonly kind: "skip_shared_draft" }
  | { readonly kind: "grant_unit"; readonly playerId: string; readonly championId: string; readonly starLevel: number }
  | {
      readonly kind: "combat_result";
      readonly combatId: string;
      readonly result: CombatResult;
    };

export interface EngineSessionState {
  readonly rngState: number;
  readonly eventSequence: number;
  readonly unitCounter: number;
  readonly seenCommandIds: readonly string[];
  readonly playerCursors: Readonly<Record<string, PlayerCursor>>;
  readonly commands: readonly PlayerCommand[];
  readonly events: readonly GameEvent[];
  readonly pendingCombats: readonly PendingCombat[];
  readonly submittedCombats: readonly SubmittedCombatRecord[];
  readonly combatResults: readonly SubmittedCombatRecord[];
  readonly actions: readonly EngineAction[];
  readonly roundKind: RoundKind;
  readonly openingEncounterResolved: boolean;
  readonly planningUnlocked: boolean;
  readonly shopRollCounter: number;
  readonly champions: readonly ChampionDefinition[];
  readonly combatStatsByChampionId: Readonly<Record<string, ChampionCombatStats>>;
  readonly progressionByPlayer: Readonly<Record<string, PlayerProgressionState>>;
  readonly openingEncounter: OpeningEncounterSession | null;
  readonly sharedDraft: SharedDraftSession | null;
  readonly pveEncounterId: string | null;
}

export interface SubmittedCombatRecord {
  readonly combatId: string;
  readonly result: CombatResult;
}

export interface EngineSave {
  readonly saveVersion: typeof ENGINE_SAVE_VERSION;
  readonly seed: string;
  readonly match: MatchState;
  readonly session: EngineSessionState;
  readonly contentPackId: string;
}

export interface EngineReplayCombat {
  readonly combatId: string;
  readonly result: CombatResult;
}

export interface ApplyCommandResult {
  readonly accepted: boolean;
  readonly reason: string | null;
}

export type LivingPlayerIds = readonly PlayerId[];
