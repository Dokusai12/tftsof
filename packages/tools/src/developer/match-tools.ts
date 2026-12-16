import {
  MATCH_ASSUMPTIONS,
  parseEngineSave,
  restoreEngine,
  serializeEngine,
  type EngineSave,
  type MatchEngine,
} from "@cinderwell/engine";
import {
  championIdSchema,
  playerIdSchema,
  type PlayerId,
  type PlayerState,
  type SharedPoolState,
  type UnitInstance,
} from "@cinderwell/protocol";

import {
  assertDeveloperToolsAllowed,
  type DeveloperToolsAccess,
} from "./access.js";
import { DeveloperToolsError } from "./errors.js";

export interface SpawnChampionRequest {
  readonly playerId: string;
  readonly championId: string;
  readonly starLevel?: number;
}

function requirePlayerId(playerId: string): PlayerId {
  return playerIdSchema.parse(playerId);
}

function requireInteger(value: number, label: string): void {
  if (!Number.isInteger(value)) {
    throw new DeveloperToolsError(`${label} must be an integer.`);
  }
}

function clonePlayer(player: PlayerState): PlayerState {
  return structuredClone(player);
}

function clonePool(pool: SharedPoolState): SharedPoolState {
  return structuredClone(pool);
}

function replacePlayerGoldOrLevel(
  engine: MatchEngine,
  playerId: PlayerId,
  patch: { readonly gold?: number; readonly level?: number },
): MatchEngine {
  const save = parseEngineSave(engine.serialize());
  const player = save.match.players.find((entry) => entry.playerId === playerId);
  if (player === undefined) {
    throw new DeveloperToolsError(`Unknown player '${playerId}'.`);
  }

  const nextPlayer: PlayerState = {
    ...player,
    gold: patch.gold ?? player.gold,
    level: patch.level ?? player.level,
  };
  const nextSave: EngineSave = {
    ...save,
    match: {
      ...save.match,
      players: save.match.players.map((entry) =>
        entry.playerId === playerId ? nextPlayer : entry,
      ),
    },
  };
  return restoreEngine(nextSave);
}

export class DeveloperMatchTools {
  private engine: MatchEngine;
  private readonly access: DeveloperToolsAccess;

  constructor(engine: MatchEngine, access: DeveloperToolsAccess) {
    this.engine = engine;
    this.access = access;
    this.assertAllowed();
  }

  getEngine(): MatchEngine {
    this.assertAllowed();
    return this.engine;
  }

  addGold(playerId: string, amount: number): PlayerState {
    this.assertAllowed();
    requireInteger(amount, "Gold amount");
    const id = requirePlayerId(playerId);
    const player = this.requirePlayer(id);
    const nextGold = player.gold + amount;
    if (nextGold < 0) {
      throw new DeveloperToolsError("Gold cannot go negative.");
    }
    this.engine = replacePlayerGoldOrLevel(this.engine, id, { gold: nextGold });
    return this.inspectPlayer(playerId);
  }

  setLevel(playerId: string, level: number): PlayerState {
    this.assertAllowed();
    requireInteger(level, "Level");
    if (level < MATCH_ASSUMPTIONS.startingLevel || level > MATCH_ASSUMPTIONS.maxLevel) {
      throw new DeveloperToolsError(
        `Level must be between ${String(MATCH_ASSUMPTIONS.startingLevel)} and ${String(MATCH_ASSUMPTIONS.maxLevel)}.`,
      );
    }
    const id = requirePlayerId(playerId);
    this.requirePlayer(id);
    this.engine = replacePlayerGoldOrLevel(this.engine, id, { level });
    return this.inspectPlayer(playerId);
  }

  spawnChampion(request: SpawnChampionRequest): UnitInstance {
    this.assertAllowed();
    const playerId = requirePlayerId(request.playerId);
    this.requirePlayer(playerId);
    const starLevel = request.starLevel ?? 1;
    requireInteger(starLevel, "Star level");
    if (starLevel < 1 || starLevel > 3) {
      throw new DeveloperToolsError("Star level must be 1, 2, or 3.");
    }

    const championId = championIdSchema.safeParse(request.championId);
    const currentChampionIds = new Set<string>(
      this.engine.getState().sharedPool.entries.map((entry) => entry.championId),
    );
    if (!championId.success || !currentChampionIds.has(championId.data)) {
      throw new DeveloperToolsError(
        `Champion '${request.championId}' is not in the current match content.`,
      );
    }

    try {
      return this.engine.grantUnit(playerId, championId.data, starLevel);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to spawn champion.";
      throw new DeveloperToolsError(message);
    }
  }

  inspectPlayer(playerId: string): PlayerState {
    this.assertAllowed();
    return clonePlayer(this.requirePlayer(requirePlayerId(playerId)));
  }

  inspectSharedPool(): SharedPoolState {
    this.assertAllowed();
    return clonePool(this.engine.getState().sharedPool);
  }

  exportMatchSnapshot(): string {
    this.assertAllowed();
    return serializeEngine(this.engine);
  }

  restoreMatchSnapshot(raw: unknown): MatchEngine {
    this.assertAllowed();
    this.engine = restoreEngine(raw);
    return this.engine;
  }

  private assertAllowed(): void {
    assertDeveloperToolsAllowed(this.access);
  }

  private requirePlayer(playerId: PlayerId): PlayerState {
    const player = this.engine.getState().players.find((entry) => entry.playerId === playerId);
    if (player === undefined) {
      throw new DeveloperToolsError(`Unknown player '${playerId}'.`);
    }
    return player;
  }
}

export function createDeveloperMatchTools(
  engine: MatchEngine,
  access: DeveloperToolsAccess,
): DeveloperMatchTools {
  return new DeveloperMatchTools(engine, access);
}
