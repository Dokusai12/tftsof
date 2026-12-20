import { createMatchEngine, type MatchEngine } from "@cinderwell/engine";
import type { CommandAck, MatchState, PlayerCommand } from "@cinderwell/protocol";

import { playStrategicOpponents, STRATEGIC_AI_LABEL } from "./ai-opponents.js";
import { createCombatPlayback, findHumanCombat, type CombatPlayback } from "./combat-playback.js";
import { loadLocalMatchContent, type LocalMatchContent } from "./roster-content.js";

export const HUMAN_PLAYER_ID = "p1";

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type HumanCommand = DistributiveOmit<PlayerCommand, "commandId" | "matchId" | "playerId" | "sequence">;

export interface FightCapture {
  readonly snapshot: MatchState;
  readonly playback: CombatPlayback | null;
  readonly summary: string | null;
}

export class LocalMatchHost {
  private engine: MatchEngine | null = null;
  private readonly sequences = new Map<string, number>();
  private commandCounter = 0;
  private seed = "cinderwell-local-slice";
  content: LocalMatchContent = loadLocalMatchContent();
  lastError: string | null = null;

  start(seed = `local-${Date.now()}`): MatchState {
    this.content = loadLocalMatchContent();
    this.seed = seed;
    this.engine = createMatchEngine({
      seed,
      contentPackId: this.content.packId,
      contentPack: this.content.pack,
      combatStatsByChampionId: this.content.combatStatsByChampionId,
      players: [
        { playerId: "p1", displayName: "You", controller: "human" },
        { playerId: "p2", displayName: "AI 2", controller: "ai" },
        { playerId: "p3", displayName: "AI 3", controller: "ai" },
        { playerId: "p4", displayName: "AI 4", controller: "ai" },
        { playerId: "p5", displayName: "AI 5", controller: "ai" },
        { playerId: "p6", displayName: "AI 6", controller: "ai" },
        { playerId: "p7", displayName: "AI 7", controller: "ai" },
        { playerId: "p8", displayName: "AI 8", controller: "ai" },
      ],
    });
    this.sequences.clear();
    this.commandCounter = 0;
    this.lastError = null;
    this.engine.startFromLobby();
    return this.engine.getState();
  }

  getEngine(): MatchEngine {
    if (this.engine === null) {
      throw new Error("No local match is running.");
    }
    return this.engine;
  }

  getState(): MatchState {
    return this.getEngine().getState();
  }

  issueHuman(command: HumanCommand): CommandAck {
    return this.issue(HUMAN_PLAYER_ID, command);
  }

  fight(): FightCapture {
    const engine = this.getEngine();
    if (engine.getState().phase !== "planning") {
      this.lastError = "Fight is only available during planning.";
      return { snapshot: engine.getState(), playback: null, summary: this.lastError };
    }
    playStrategicOpponents(
      engine,
      HUMAN_PLAYER_ID,
      this.seed,
      {
        champions: this.content.pack.champions,
        combatStatsByChampionId: this.content.combatStatsByChampionId,
      },
      (playerId) => this.sequences.get(playerId) ?? 0,
      (playerId, command) => this.issue(playerId, command).accepted,
    );
    const snapshot = engine.getState();
    const previousCount = engine.getReplay().combatResults.length;
    for (const player of engine.getState().players) {
      if (player.eliminated || player.playerId === HUMAN_PLAYER_ID) {
        continue;
      }
      if (!player.ready) {
        this.issue(player.playerId, { type: "ready" });
      }
    }
    const humanReady = this.issue(HUMAN_PLAYER_ID, { type: "ready" });
    if (!humanReady.accepted) {
      return { snapshot, playback: null, summary: this.lastError };
    }
    const fresh = engine.getReplay().combatResults.slice(previousCount);
    const humanCombat = findHumanCombat(fresh, HUMAN_PLAYER_ID);
    if (humanCombat === undefined) {
      this.lastError = "The engine resolved the round without a combat record for your seat.";
      return { snapshot: engine.getState(), playback: null, summary: this.lastError };
    }
    const playback = createCombatPlayback(snapshot, humanCombat, HUMAN_PLAYER_ID);
    this.lastError = null;
    return { snapshot, playback, summary: null };
  }

  opponentDisclaimer(): string {
    return STRATEGIC_AI_LABEL;
  }

  private issue(playerId: string, command: object): CommandAck {
    const engine = this.getEngine();
    this.commandCounter += 1;
    const sequence = this.sequences.get(playerId) ?? 0;
    const payload = {
      ...command,
      commandId: `${playerId}-${this.commandCounter}`,
      matchId: engine.getState().matchId,
      playerId,
      sequence,
    };
    const ack = engine.applyCommand(payload);
    if (ack.accepted) {
      this.sequences.set(playerId, sequence + 1);
      this.lastError = null;
    } else {
      this.lastError = ack.reason;
    }
    return ack;
  }
}
