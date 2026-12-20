import type { ContentPack } from "@cinderwell/content";

import { asPlayerId } from "../ids.js";
import { MatchEngine } from "../match/engine.js";
import { restoreEngine } from "../match/serialize.js";
import type { CreateMatchRequest, EngineAction } from "../match/types.js";
import type { ReplayRecord } from "./types.js";

export function createReplayRecord(engine: MatchEngine): ReplayRecord {
  return engine.getReplay();
}

export function restoreReplay(record: ReplayRecord, contentPack?: ContentPack): MatchEngine {
  if (record.save === null) {
    throw new Error("Replay restore requires a saved engine snapshot.");
  }
  return restoreEngine(record.save, contentPack);
}

export function applyReplayAction(engine: MatchEngine, action: EngineAction): void {
  switch (action.kind) {
    case "command":
      engine.applyCommand(action.command);
      return;
    case "start_from_lobby":
      engine.startFromLobby();
      return;
    case "end_planning":
      engine.endPlanning();
      return;
    case "skip_opening_encounter":
      engine.skipOpeningEncounter();
      return;
    case "skip_shared_draft":
      engine.skipSharedDraft();
      return;
    case "grant_unit":
      engine.grantUnit(asPlayerId(action.playerId), action.championId, action.starLevel);
      return;
    case "combat_result":
      // Combat is re-simulated from the pending CombatInput. Recorded results
      // are inspection data, not a predetermined winner.
      return;
  }
}

export function replayCommands(
  request: CreateMatchRequest,
  record: ReplayRecord,
): MatchEngine {
  const engine = MatchEngine.create({ ...request, seed: record.seed });
  for (const action of record.actions) {
    applyReplayAction(engine, action);
    engine.runUntilBlocked();
  }
  return engine;
}
