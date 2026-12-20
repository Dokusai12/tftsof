import type { ChampionDefinition, ContentPack } from "@cinderwell/content";
import {
  CINDERWELL_LOOT_TABLE,
  CINDERWELL_OPENING_ENCOUNTERS,
  CINDERWELL_PVE_COMBAT_STATS,
  CINDERWELL_ROSTER_COMBAT_STATS,
  CINDERWELL_ROSTER_PACK_ID,
  CINDERWELL_SET_QUESTS,
  CINDERWELL_UNIQUE_TRAIT_IDS,
  CINDERWELL_UNLOCK_QUESTS,
} from "@cinderwell/content";
import { simulateCombat, type CombatResult } from "@cinderwell/combat";
import {
  CINDERWELL_ECONOMY_TABLES,
  applyExperience,
  buyExperience,
  buyShopOffer,
  computeRoundIncome,
  createSharedPool,
  grantFreeRerolls,
  computeBuyCost,
  grantGold,
  grantPassiveExperience,
  refreshShop,
  releaseEliminatedPlayer,
  remainingCopies,
  rerollShop,
  returnPoolCopies,
  sellOwnedUnit,
  setShopLock,
  takePoolCopies,
} from "@cinderwell/economy";
import {
  ENGINE_VERSION,
  PROTOCOL_VERSION,
  championCombatStatsSchema,
  gameEventSchema,
  matchStateSchema,
  playerCommandSchema,
  type ChampionCombatStats,
  type ChampionId,
  type CommandAck,
  type GameEvent,
  type MatchPhase,
  type MatchState,
  type PlayerCommand,
  type PlayerId,
  type PlayerState,
  type UnitInstance,
} from "@cinderwell/protocol";

import { MATCH_ASSUMPTIONS, assumedBoardCapacity } from "../assumptions.js";
import {
  benchOccupant,
  boardOccupant,
  cloneUnit,
  findUnit,
  firstEmptyBenchSlot,
  isBenchSlot,
  isBoardHex,
} from "../board.js";
import {
  buildCombatInput,
  parseCombatResult,
  pveOpponentId,
  snapshotBoard,
  type CombatResolver,
  type CombatStatsLookup,
  type PendingCombat,
} from "../combat/handoff.js";
import { COMMAND_REASONS } from "../commands/reasons.js";
import {
  INTERNAL_SLICE_BASE_STATS,
  INTERNAL_SLICE_CHAMPIONS,
  INTERNAL_SLICE_PACK,
  INTERNAL_SLICE_PACK_ID,
  INTERNAL_SLICE_PVE_DUMMY,
} from "../content/internal-slice-roster.js";
import { nextEvent, type EventDraft } from "../events/emit.js";
import { cloneJson, hashCanonical } from "../hash.js";
import {
  asChampionId,
  asCommandId,
  asContentPackId,
  asEncounterId,
  asMatchId,
  asUnitInstanceId,
  sanitizeIdFragment,
} from "../ids.js";
import {
  createPlaceholderShop,
  createPlayerState,
  defaultPlayers,
} from "../player/create-player.js";
import { createSeededRng, restoreSeededRng, shuffleInPlace, type SeededRng } from "../random/rng.js";
import type { ReplayRecord } from "../replay/types.js";
import { describeRound, type RoundKind } from "../rounds/schedule.js";
import {
  buildSharedDraft,
  releasedDraftPlayers,
} from "../progression/draft.js";
import {
  fieldsTrait,
  unlocksReady,
  withCounter,
  withSetCounter,
} from "../progression/evaluate.js";
import { describePveEncounter, snapshotPveEncounter } from "../progression/pve.js";
import {
  emptyPlayerProgression,
  type OpeningEncounterSession,
  type PlayerProgressionState,
  type ProgressionSnapshot,
  type SharedDraftSession,
} from "../progression/types.js";
import {
  ENGINE_SAVE_VERSION,
  type CreateMatchRequest,
  type EngineAction,
  type EngineSave,
  type EngineSessionState,
  type PlayerCursor,
  type SubmittedCombatRecord,
} from "./types.js";

interface MutableSession {
  rng: SeededRng;
  eventSequence: number;
  unitCounter: number;
  shopRollCounter: number;
  seenCommandIds: Set<string>;
  playerCursors: Map<string, PlayerCursor>;
  commands: PlayerCommand[];
  events: GameEvent[];
  pendingCombats: PendingCombat[];
  submittedCombats: Map<string, CombatResult>;
  combatResults: SubmittedCombatRecord[];
  actions: EngineAction[];
  roundKind: RoundKind;
  openingEncounterResolved: boolean;
  champions: readonly ChampionDefinition[];
  combatStatsByChampionId: Readonly<Record<string, ChampionCombatStats>>;
  progressionByPlayer: Map<string, PlayerProgressionState>;
  openingEncounter: OpeningEncounterSession | null;
  sharedDraft: SharedDraftSession | null;
  pveEncounterId: string | null;
}

interface ResolvedRoster {
  readonly pack: ContentPack;
  readonly champions: readonly ChampionDefinition[];
  readonly combatStatsByChampionId: Readonly<Record<string, ChampionCombatStats>>;
}

function cloneMatch(match: MatchState): MatchState {
  return cloneJson(match);
}

function replacePlayer(match: MatchState, player: PlayerState): MatchState {
  return {
    ...match,
    players: match.players.map((entry) => (entry.playerId === player.playerId ? player : entry)),
  };
}

function livingPlayers(match: MatchState): PlayerState[] {
  return match.players.filter((player) => !player.eliminated);
}

function resolveRoster(request: CreateMatchRequest): ResolvedRoster {
  if (request.contentPack === undefined) {
    return {
      pack: INTERNAL_SLICE_PACK,
      champions: INTERNAL_SLICE_CHAMPIONS,
      combatStatsByChampionId: {
        ...INTERNAL_SLICE_BASE_STATS,
        [INTERNAL_SLICE_PVE_DUMMY.championId]: INTERNAL_SLICE_PVE_DUMMY.stats,
        ...CINDERWELL_PVE_COMBAT_STATS,
      },
    };
  }

  const stats =
    request.combatStatsByChampionId ??
    (request.contentPack.packId === INTERNAL_SLICE_PACK_ID
      ? {
          ...INTERNAL_SLICE_BASE_STATS,
          [INTERNAL_SLICE_PVE_DUMMY.championId]: INTERNAL_SLICE_PVE_DUMMY.stats,
        }
      : request.contentPack.packId === CINDERWELL_ROSTER_PACK_ID
        ? CINDERWELL_ROSTER_COMBAT_STATS
        : undefined);
  if (stats === undefined) {
    throw new Error("Combat stats are required for every champion in the loaded pack.");
  }
  for (const champion of request.contentPack.champions) {
    if (stats[champion.id] === undefined) {
      throw new Error(`Missing combat stats for champion '${champion.id}'.`);
    }
    championCombatStatsSchema.parse(stats[champion.id]);
  }
  return {
    pack: request.contentPack,
    champions: request.contentPack.champions,
    combatStatsByChampionId: { ...stats, ...CINDERWELL_PVE_COMBAT_STATS },
  };
}

function restoreRoster(
  champions: readonly ChampionDefinition[] | undefined,
  combatStatsByChampionId: Readonly<Record<string, ChampionCombatStats>> | undefined,
  contentPack: ContentPack | undefined,
): ResolvedRoster {
  if (champions !== undefined && combatStatsByChampionId !== undefined) {
    return {
      pack: contentPack ?? INTERNAL_SLICE_PACK,
      champions,
      combatStatsByChampionId,
    };
  }
  if (contentPack !== undefined) {
    return resolveRoster({
      seed: "restore",
      contentPackId: contentPack.packId,
      contentPack,
    });
  }
  return resolveRoster({ seed: "restore", contentPackId: INTERNAL_SLICE_PACK_ID });
}

export class MatchEngine {
  private match: MatchState;
  private readonly session: MutableSession;
  private readonly contentPackId: string;

  private constructor(match: MatchState, session: MutableSession, contentPackId: string) {
    this.match = match;
    this.session = session;
    this.contentPackId = contentPackId;
  }

  static create(request: CreateMatchRequest): MatchEngine {
    if (request.seed.length === 0) {
      throw new Error("Match seed must be non-empty.");
    }

    const players = request.players ?? defaultPlayers();
    if (players.length !== MATCH_ASSUMPTIONS.playerCount) {
      throw new Error(`Cinderwell matches require ${MATCH_ASSUMPTIONS.playerCount} players.`);
    }

    const uniqueIds = new Set(players.map((player) => player.playerId));
    if (uniqueIds.size !== players.length) {
      throw new Error("Player ids must be unique.");
    }

    const roster = resolveRoster(request);
    const matchId = asMatchId(
      request.matchId ?? `match-${sanitizeIdFragment(request.seed)}`,
    );
    const playerStates = players.map((player) => createPlayerState(player));
    const round = describeRound(0);
    const pack = roster.pack;
    const versions = {
      rulesetVersion: pack.ruleset.rulesetVersion,
      contentVersion: pack.packVersion,
      protocolVersion: PROTOCOL_VERSION,
      engineVersion: ENGINE_VERSION,
    };

    const match: MatchState = {
      matchId,
      seed: request.seed,
      phase: "lobby",
      versions,
      contentPackId: asContentPackId(request.contentPackId),
      clock: {
        roundIndex: 0,
        stageLabel: round.stageLabel,
        phaseStartedAtMs: null,
        phaseDurationMs: null,
      },
      players: playerStates,
      sharedPool: createSharedPool(roster.champions),
      activePlayerIds: playerStates.map((player) => player.playerId),
      eliminatedPlayerIds: [],
      winnerId: null,
    };

    const session: MutableSession = {
      rng: createSeededRng(request.seed),
      eventSequence: 0,
      unitCounter: 0,
      shopRollCounter: 0,
      seenCommandIds: new Set(),
      playerCursors: new Map(playerStates.map((player) => [player.playerId, { nextSequence: 0 }])),
      commands: [],
      events: [],
      pendingCombats: [],
      submittedCombats: new Map(),
      combatResults: [],
      actions: [],
      roundKind: round.kind,
      openingEncounterResolved: false,
      champions: roster.champions,
      combatStatsByChampionId: {
        ...roster.combatStatsByChampionId,
        ...CINDERWELL_PVE_COMBAT_STATS,
      },
      progressionByPlayer: new Map(
        playerStates.map((player) => [player.playerId, emptyPlayerProgression()]),
      ),
      openingEncounter: null,
      sharedDraft: null,
      pveEncounterId: null,
    };

    const engine = new MatchEngine(matchStateSchema.parse(match), session, request.contentPackId);
    engine.emit({
      type: "match_created",
      priority: "system",
      payload: { seed: request.seed },
    });
    return engine;
  }

  static restore(save: EngineSave, contentPack?: ContentPack): MatchEngine {
    if (save.saveVersion !== ENGINE_SAVE_VERSION) {
      throw new Error(`Unsupported engine save version '${String(save.saveVersion)}'.`);
    }
    const match = matchStateSchema.parse(save.match);
    const roster = restoreRoster(
      save.session.champions,
      save.session.combatStatsByChampionId,
      contentPack,
    );
    const session: MutableSession = {
      rng: restoreSeededRng(save.seed, save.session.rngState),
      eventSequence: save.session.eventSequence,
      unitCounter: save.session.unitCounter,
      shopRollCounter: save.session.shopRollCounter ?? 0,
      seenCommandIds: new Set(save.session.seenCommandIds),
      playerCursors: new Map(Object.entries(save.session.playerCursors)),
      commands: save.session.commands.map((command) => playerCommandSchema.parse(command)),
      events: save.session.events.map((event) => gameEventSchema.parse(event)),
      pendingCombats: [...save.session.pendingCombats],
      submittedCombats: new Map(
        save.session.submittedCombats.map((entry) => [entry.combatId, parseCombatResult(entry.result)]),
      ),
      combatResults: save.session.combatResults.map((entry) => ({
        combatId: entry.combatId,
        result: parseCombatResult(entry.result),
      })),
      actions: [...(save.session.actions ?? [])],
      roundKind: save.session.roundKind,
      openingEncounterResolved: save.session.openingEncounterResolved,
      champions: roster.champions,
      combatStatsByChampionId: {
        ...roster.combatStatsByChampionId,
        ...CINDERWELL_PVE_COMBAT_STATS,
      },
      progressionByPlayer: new Map(
        match.players.map((player) => [
          player.playerId,
          save.session.progressionByPlayer?.[player.playerId] ?? emptyPlayerProgression(),
        ]),
      ),
      openingEncounter: save.session.openingEncounter ?? null,
      sharedDraft: save.session.sharedDraft ?? null,
      pveEncounterId: save.session.pveEncounterId ?? null,
    };
    return new MatchEngine(match, session, save.contentPackId);
  }

  getState(): MatchState {
    return cloneMatch(this.match);
  }

  getEvents(): readonly GameEvent[] {
    return this.session.events.map((event) => cloneJson(event));
  }

  getPendingCombats(): readonly PendingCombat[] {
    return this.session.pendingCombats.map((combat) => cloneJson(combat));
  }

  hashState(): string {
    return hashCanonical({
      match: this.match,
      progression: this.getProgressionSnapshot(),
    });
  }

  getProgressionSnapshot(): ProgressionSnapshot {
    const players: Record<string, PlayerProgressionState> = {};
    for (const [playerId, state] of this.session.progressionByPlayer) {
      players[playerId] = cloneJson(state);
    }
    return {
      openingEncounter: this.session.openingEncounter === null ? null : cloneJson(this.session.openingEncounter),
      sharedDraft: this.session.sharedDraft === null ? null : cloneJson(this.session.sharedDraft),
      players,
      pveEncounterId: this.session.pveEncounterId,
    };
  }

  isBlocked(): boolean {
    if (this.match.phase === "final_results") {
      return false;
    }
    if (this.match.phase === "lobby") {
      return livingPlayers(this.match).some((player) => !player.ready);
    }
    if (this.match.phase === "planning") {
      return livingPlayers(this.match).some((player) => !player.ready);
    }
    if (this.match.phase === "opening_encounter") {
      return livingPlayers(this.match).some(
        (player) => this.progressionFor(player.playerId).openingChoiceId === null,
      );
    }
    if (this.match.phase === "shared_draft") {
      return livingPlayers(this.match).some(
        (player) => this.progressionFor(player.playerId).draftOfferIndex === null,
      );
    }
    return false;
  }

  applyCommand(raw: unknown): CommandAck {
    const parsed = playerCommandSchema.safeParse(raw);
    if (!parsed.success) {
      const fallbackId =
        typeof raw === "object" && raw !== null && "commandId" in raw && typeof raw.commandId === "string"
          ? raw.commandId
          : "invalid-command";
      const fallbackSequence =
        typeof raw === "object" &&
        raw !== null &&
        "sequence" in raw &&
        typeof raw.sequence === "number" &&
        Number.isInteger(raw.sequence) &&
        raw.sequence >= 0
          ? raw.sequence
          : 0;
      return {
        commandId: asCommandId(fallbackId),
        sequence: fallbackSequence,
        accepted: false,
        reason: COMMAND_REASONS.invalid,
      };
    }

    const command = parsed.data;
    const reject = (reason: string): CommandAck => {
      this.session.seenCommandIds.add(command.commandId);
      this.emit({
        type: "command_rejected",
        owner: { kind: "player", playerId: command.playerId },
        payload: {
          playerId: command.playerId,
          commandType: command.type,
          reason,
        },
      });
      return {
        commandId: command.commandId,
        sequence: command.sequence,
        accepted: false,
        reason,
      };
    };

    if (command.matchId !== this.match.matchId) {
      return reject(COMMAND_REASONS.wrongMatch);
    }
    if (this.session.seenCommandIds.has(command.commandId)) {
      this.emit({
        type: "command_rejected",
        owner: { kind: "player", playerId: command.playerId },
        payload: {
          playerId: command.playerId,
          commandType: command.type,
          reason: COMMAND_REASONS.duplicate,
        },
      });
      return {
        commandId: command.commandId,
        sequence: command.sequence,
        accepted: false,
        reason: COMMAND_REASONS.duplicate,
      };
    }
    if (this.match.phase === "final_results") {
      return reject(COMMAND_REASONS.matchOver);
    }

    const player = this.match.players.find((entry) => entry.playerId === command.playerId);
    if (player === undefined) {
      return reject(COMMAND_REASONS.unknownPlayer);
    }
    if (player.eliminated) {
      return reject(COMMAND_REASONS.eliminated);
    }

    const cursor = this.session.playerCursors.get(player.playerId) ?? { nextSequence: 0 };
    if (command.sequence !== cursor.nextSequence) {
      return reject(COMMAND_REASONS.badSequence);
    }

    const validationError = this.validateCommand(player, command);
    if (validationError !== null) {
      return reject(validationError);
    }

    this.applyValidatedCommand(player, command);
    this.session.seenCommandIds.add(command.commandId);
    this.session.playerCursors.set(player.playerId, { nextSequence: cursor.nextSequence + 1 });
    this.session.commands.push(command);
    this.session.actions.push({ kind: "command", command });
    this.emit({
      type: "command_applied",
      owner: { kind: "player", playerId: command.playerId },
      payload: { playerId: command.playerId, commandType: command.type },
    });
    this.match = matchStateSchema.parse(this.match);
    this.evaluateProgression();
    this.maybeAutoAdvanceFromReady();
    this.maybeAutoAdvanceFromInteractive();
    return {
      commandId: command.commandId,
      sequence: command.sequence,
      accepted: true,
      reason: null,
    };
  }

  startFromLobby(): void {
    if (this.match.phase !== "lobby") {
      throw new Error("startFromLobby is only legal in lobby.");
    }
    this.match = {
      ...this.match,
      players: this.match.players.map((player) => ({ ...player, ready: true })),
    };
    this.session.actions.push({ kind: "start_from_lobby" });
    this.transitionTo("setup");
    this.runAutomaticPhases();
  }

  endPlanning(): void {
    if (this.match.phase !== "planning") {
      throw new Error("endPlanning is only legal in planning.");
    }
    this.session.actions.push({ kind: "end_planning" });
    this.leavePlanning();
  }

  skipOpeningEncounter(): void {
    if (this.match.phase !== "opening_encounter") {
      throw new Error("skipOpeningEncounter is only legal in opening_encounter.");
    }
    this.session.actions.push({ kind: "skip_opening_encounter" });
    this.applyDefaultOpeningChoices();
    this.finishOpeningEncounter();
  }

  skipSharedDraft(): void {
    if (this.match.phase !== "shared_draft") {
      throw new Error("skipSharedDraft is only legal in shared_draft.");
    }
    this.session.actions.push({ kind: "skip_shared_draft" });
    this.applyDefaultDraftPicks();
    this.finishSharedDraft();
  }

  submitCombatResult(_combatId: string, _rawResult: unknown): void {
    throw new Error(COMMAND_REASONS.predeterminedCombat);
  }

  resolvePendingCombats(resolver: CombatResolver = (input) => simulateCombat(input)): void {
    if (this.match.phase !== "combat" && this.match.phase !== "initial_pve") {
      throw new Error("Pending combats can only be resolved during combat.");
    }
    for (const pending of [...this.session.pendingCombats]) {
      if (!this.session.submittedCombats.has(pending.combatId)) {
        this.recordCombatResult(pending.combatId, resolver(pending.input));
      }
    }
    if (
      this.session.pendingCombats.length > 0 &&
      this.session.pendingCombats.every((combat) => this.session.submittedCombats.has(combat.combatId))
    ) {
      this.transitionTo("combat_resolution");
      this.runAutomaticPhases();
    }
  }

  tryResolveWithCombatPackage(): boolean {
    this.resolvePendingCombats((input) => simulateCombat(input));
    return true;
  }

  runUntilBlocked(): MatchState {
    this.runAutomaticPhases();
    return this.getState();
  }

  grantUnit(playerId: PlayerId, championId: string, starLevel = 1): UnitInstance {
    if (this.match.phase !== "setup" && this.match.phase !== "planning" && this.match.phase !== "shop_refresh") {
      throw new Error("Units can only be granted during setup, shop refresh, or planning.");
    }
    const player = this.requirePlayer(playerId);
    const slot = firstEmptyBenchSlot(player);
    if (slot === null) {
      throw new Error("Cannot grant a unit because the bench is full.");
    }
    const champion = this.session.champions.find((entry) => entry.id === championId);
    if (champion === undefined) {
      throw new Error(`Cannot grant unknown champion '${championId}'.`);
    }
    const copies = starLevel <= 1 ? 1 : starLevel === 2 ? 3 : 9;
    const taken = takePoolCopies(this.match.sharedPool, champion.id, copies);
    if (!taken.ok) {
      throw new Error(taken.reason);
    }
    this.session.unitCounter += 1;
    const unit: UnitInstance = {
      instanceId: asUnitInstanceId(`unit-${this.session.unitCounter}`),
      championId: asChampionId(championId),
      starLevel,
      location: "bench",
      hex: null,
      benchSlot: slot,
      itemIds: [],
      ownerId: player.playerId,
    };
    this.match = {
      ...replacePlayer(this.match, {
        ...player,
        bench: [...player.bench, unit],
      }),
      sharedPool: taken.value,
    };
    this.session.actions.push({
      kind: "grant_unit",
      playerId: player.playerId,
      championId,
      starLevel,
    });
    return unit;
  }

  save(): EngineSave {
    return {
      saveVersion: ENGINE_SAVE_VERSION,
      seed: this.match.seed,
      match: this.getState(),
      contentPackId: this.contentPackId,
      session: this.exportSession(),
    };
  }

  serialize(): string {
    return JSON.stringify(this.save());
  }

  getReplay(): ReplayRecord {
    return {
      seed: this.match.seed,
      commands: this.session.commands.map((command) => cloneJson(command)),
      events: this.getEvents(),
      combatResults: this.session.combatResults.map((entry) => cloneJson(entry)),
      actions: this.session.actions.map((action) => cloneJson(action)),
      finalState: this.match.phase === "final_results" ? this.getState() : null,
      save: this.save(),
    };
  }

  private exportSession(): EngineSessionState {
    const playerCursors: Record<string, PlayerCursor> = {};
    for (const [playerId, cursor] of this.session.playerCursors) {
      playerCursors[playerId] = cursor;
    }
    return {
      rngState: this.session.rng.getState(),
      eventSequence: this.session.eventSequence,
      unitCounter: this.session.unitCounter,
      seenCommandIds: [...this.session.seenCommandIds],
      playerCursors,
      commands: this.session.commands.map((command) => cloneJson(command)),
      events: this.getEvents(),
      pendingCombats: this.getPendingCombats(),
      submittedCombats: [...this.session.submittedCombats.entries()].map(([combatId, result]) => ({
        combatId,
        result: cloneJson(result),
      })),
      combatResults: this.session.combatResults.map((entry) => cloneJson(entry)),
      actions: this.session.actions.map((action) => cloneJson(action)),
      roundKind: this.session.roundKind,
      openingEncounterResolved: this.session.openingEncounterResolved,
      planningUnlocked: this.match.phase === "planning",
      shopRollCounter: this.session.shopRollCounter,
      champions: this.session.champions.map((champion) => cloneJson(champion)),
      combatStatsByChampionId: cloneJson(this.session.combatStatsByChampionId),
      progressionByPlayer: this.getProgressionSnapshot().players,
      openingEncounter:
        this.session.openingEncounter === null ? null : cloneJson(this.session.openingEncounter),
      sharedDraft: this.session.sharedDraft === null ? null : cloneJson(this.session.sharedDraft),
      pveEncounterId: this.session.pveEncounterId,
    };
  }

  private validateCommand(player: PlayerState, command: PlayerCommand): string | null {
    switch (command.type) {
      case "ready":
        if (this.match.phase !== "lobby" && this.match.phase !== "planning") {
          return COMMAND_REASONS.notReadyPhase;
        }
        return null;
      case "buy_unit":
        if (!this.canUseShop()) {
          return COMMAND_REASONS.wrongPhase;
        }
        return this.validateBuy(player, command.shopSlotIndex);
      case "sell_unit":
        if (!this.canManageUnits()) {
          return COMMAND_REASONS.wrongPhase;
        }
        return findUnit(player, command.unitInstanceId) === undefined
          ? COMMAND_REASONS.unknownUnit
          : null;
      case "move_unit":
        if (!this.canManageUnits()) {
          return COMMAND_REASONS.wrongPhase;
        }
        return this.validateMove(player, command);
      case "swap_units":
        if (!this.canManageUnits()) {
          return COMMAND_REASONS.wrongPhase;
        }
        if (command.firstUnitInstanceId === command.secondUnitInstanceId) {
          return COMMAND_REASONS.sameUnit;
        }
        if (
          findUnit(player, command.firstUnitInstanceId) === undefined ||
          findUnit(player, command.secondUnitInstanceId) === undefined
        ) {
          return COMMAND_REASONS.unknownUnit;
        }
        return this.validateSwapCapacity(player, command);
      case "refresh_shop":
        if (!this.canUseShop()) {
          return COMMAND_REASONS.wrongPhase;
        }
        if (player.shop.locked) {
          return COMMAND_REASONS.shopLocked;
        }
        if (
          player.shop.freeRerolls <= 0 &&
          player.gold < CINDERWELL_ECONOMY_TABLES.rerollCost.value
        ) {
          return COMMAND_REASONS.gold;
        }
        return null;
      case "set_shop_lock":
        if (!this.canUseShop()) {
          return COMMAND_REASONS.wrongPhase;
        }
        return null;
      case "buy_experience":
        if (!this.canUseShop()) {
          return COMMAND_REASONS.wrongPhase;
        }
        if (player.level >= MATCH_ASSUMPTIONS.maxLevel) {
          return COMMAND_REASONS.maxLevel;
        }
        if (player.gold < MATCH_ASSUMPTIONS.buyExperienceGold) {
          return COMMAND_REASONS.gold;
        }
        return null;
      case "equip_item":
      case "unequip_item":
        if (!this.canManageUnits()) {
          return COMMAND_REASONS.wrongPhase;
        }
        return COMMAND_REASONS.unknownItem;
      case "select_augment":
        if (this.match.phase !== "augment_selection") {
          return COMMAND_REASONS.wrongPhase;
        }
        return COMMAND_REASONS.noAugmentOffer;
      case "draft_pick":
        if (this.match.phase !== "shared_draft") {
          return COMMAND_REASONS.wrongPhase;
        }
        return this.validateDraftPick(player, command.offerIndex);
      case "choose_encounter_option":
        if (this.match.phase !== "opening_encounter") {
          return COMMAND_REASONS.wrongPhase;
        }
        return this.validateEncounterOption(player, command.optionId);
    }
  }

  private validateBuy(player: PlayerState, shopSlotIndex: number): string | null {
    const offer = player.shop.offers.find((entry) => entry.slotIndex === shopSlotIndex);
    if (offer === undefined || offer.sold || offer.championId === null || offer.cost === null) {
      return COMMAND_REASONS.shopSlot;
    }
    if (player.gold < offer.cost) {
      return COMMAND_REASONS.gold;
    }
    if (firstEmptyBenchSlot(player) === null) {
      return COMMAND_REASONS.benchFull;
    }
    return null;
  }

  private validateMove(player: PlayerState, command: Extract<PlayerCommand, { type: "move_unit" }>): string | null {
    const unit = findUnit(player, command.unitInstanceId);
    if (unit === undefined) {
      return COMMAND_REASONS.unknownUnit;
    }
    if (command.destination.kind === "board") {
      if (!isBoardHex(command.destination.hex)) {
        return COMMAND_REASONS.badHex;
      }
      const occupant = boardOccupant(player, command.destination.hex);
      if (occupant !== undefined && occupant.instanceId !== unit.instanceId) {
        return COMMAND_REASONS.occupied;
      }
      if (unit.location !== "board" && player.board.length >= assumedBoardCapacity(player.level)) {
        return COMMAND_REASONS.boardFull;
      }
      return null;
    }
    if (!isBenchSlot(command.destination.benchSlot)) {
      return COMMAND_REASONS.badBench;
    }
    const occupant = benchOccupant(player, command.destination.benchSlot);
    if (occupant !== undefined && occupant.instanceId !== unit.instanceId) {
      return COMMAND_REASONS.occupied;
    }
    return null;
  }

  private validateSwapCapacity(
    player: PlayerState,
    command: Extract<PlayerCommand, { type: "swap_units" }>,
  ): string | null {
    const first = findUnit(player, command.firstUnitInstanceId);
    const second = findUnit(player, command.secondUnitInstanceId);
    if (first === undefined || second === undefined) {
      return COMMAND_REASONS.unknownUnit;
    }
    const firstToBoard = second.location === "board" && first.location !== "board";
    const secondToBoard = first.location === "board" && second.location !== "board";
    if (firstToBoard || secondToBoard) {
      const boardCount = player.board.length;
      if (boardCount >= assumedBoardCapacity(player.level) && first.location !== "board" && second.location !== "board") {
        return COMMAND_REASONS.boardFull;
      }
    }
    return null;
  }

  private applyValidatedCommand(player: PlayerState, command: PlayerCommand): void {
    switch (command.type) {
      case "ready":
        this.match = replacePlayer(this.match, { ...player, ready: true });
        return;
      case "set_shop_lock":
        this.match = replacePlayer(this.match, setShopLock(player, command.locked));
        return;
      case "buy_experience": {
        const bought = buyExperience(player);
        if (!bought.ok) {
          throw new Error(bought.reason);
        }
        this.match = replacePlayer(this.match, bought.value);
        return;
      }
      case "sell_unit":
        this.sellUnit(player, command.unitInstanceId);
        return;
      case "move_unit":
        this.moveUnit(player, command);
        return;
      case "swap_units":
        this.swapUnits(player, command.firstUnitInstanceId, command.secondUnitInstanceId);
        return;
      case "buy_unit":
        this.buyUnit(player, command.shopSlotIndex);
        return;
      case "refresh_shop":
        this.rerollPlayerShop(player);
        return;
      case "choose_encounter_option":
        this.chooseEncounterOption(player, command.optionId);
        return;
      case "draft_pick":
        this.applyDraftPick(player, command.offerIndex);
        return;
      default:
        throw new Error(`Validated command '${command.type}' has no apply path.`);
    }
  }

  private nextShopSeed(playerId: PlayerId, kind: "refresh" | "reroll"): string {
    this.session.shopRollCounter += 1;
    return `${this.match.seed}::shop::${this.match.clock.roundIndex}::${playerId}::${kind}::${this.session.shopRollCounter}`;
  }

  private rerollPlayerShop(player: PlayerState): void {
    const rolled = rerollShop({
      player,
      pool: this.match.sharedPool,
      champions: this.session.champions,
      seed: this.nextShopSeed(player.playerId, "reroll"),
    });
    if (!rolled.ok) {
      throw new Error(rolled.reason);
    }
    this.match = {
      ...replacePlayer(this.match, rolled.value.player),
      sharedPool: rolled.value.pool,
    };
    this.applyShopGuarantee(player.playerId);
    const current = this.progressionFor(player.playerId);
    this.session.progressionByPlayer.set(player.playerId, {
      ...current,
      planningRerolls: current.planningRerolls + 1,
    });
  }

  private buyUnit(player: PlayerState, shopSlotIndex: number): void {
    this.session.unitCounter += 1;
    const bought = buyShopOffer({
      player,
      pool: this.match.sharedPool,
      champions: this.session.champions,
      shopSlotIndex,
      unitInstanceId: `unit-${this.session.unitCounter}`,
    });
    if (!bought.ok) {
      throw new Error(bought.reason);
    }
    this.match = {
      ...replacePlayer(this.match, bought.value.player),
      sharedPool: bought.value.pool,
    };
  }

  private sellUnit(player: PlayerState, unitInstanceId: string): void {
    const sold = sellOwnedUnit({
      player,
      pool: this.match.sharedPool,
      champions: this.session.champions,
      unitInstanceId: asUnitInstanceId(unitInstanceId),
    });
    if (!sold.ok) {
      throw new Error(sold.reason);
    }
    this.match = {
      ...replacePlayer(this.match, {
        ...sold.value.player,
        itemBench: [...sold.value.player.itemBench, ...sold.value.returnedItemIds],
      }),
      sharedPool: sold.value.pool,
    };
  }

  private moveUnit(
    player: PlayerState,
    command: Extract<PlayerCommand, { type: "move_unit" }>,
  ): void {
    const unit = findUnit(player, command.unitInstanceId);
    if (unit === undefined) {
      throw new Error("Move validation missed a missing unit.");
    }
    const without = {
      ...player,
      board: player.board.filter((entry) => entry.instanceId !== unit.instanceId),
      bench: player.bench.filter((entry) => entry.instanceId !== unit.instanceId),
    };
    if (command.destination.kind === "board") {
      const moved: UnitInstance = {
        ...cloneUnit(unit),
        location: "board",
        hex: { q: command.destination.hex.q, r: command.destination.hex.r },
        benchSlot: null,
      };
      this.match = replacePlayer(this.match, { ...without, board: [...without.board, moved] });
      return;
    }
    const moved: UnitInstance = {
      ...cloneUnit(unit),
      location: "bench",
      hex: null,
      benchSlot: command.destination.benchSlot,
    };
    this.match = replacePlayer(this.match, { ...without, bench: [...without.bench, moved] });
  }

  private swapUnits(player: PlayerState, firstId: string, secondId: string): void {
    const first = findUnit(player, firstId);
    const second = findUnit(player, secondId);
    if (first === undefined || second === undefined) {
      throw new Error("Swap validation missed a missing unit.");
    }
    const relocatedFirst = relocateUnit(first, second);
    const relocatedSecond = relocateUnit(second, first);
    const othersBoard = player.board.filter(
      (unit) => unit.instanceId !== first.instanceId && unit.instanceId !== second.instanceId,
    );
    const othersBench = player.bench.filter(
      (unit) => unit.instanceId !== first.instanceId && unit.instanceId !== second.instanceId,
    );
    const board = [...othersBoard];
    const bench = [...othersBench];
    for (const unit of [relocatedFirst, relocatedSecond]) {
      if (unit.location === "board") {
        board.push(unit);
      } else {
        bench.push(unit);
      }
    }
    this.match = replacePlayer(this.match, { ...player, board, bench });
  }

  private canManageUnits(): boolean {
    return (
      this.match.phase === "planning" ||
      this.match.phase === "shop_refresh" ||
      this.match.phase === "shared_draft"
    );
  }

  private canUseShop(): boolean {
    return (
      this.match.phase === "planning" ||
      this.match.phase === "shop_refresh" ||
      this.match.phase === "shared_draft"
    );
  }

  private maybeAutoAdvanceFromReady(): void {
    if (this.match.phase === "lobby" && livingPlayers(this.match).every((player) => player.ready)) {
      this.transitionTo("setup");
      this.runAutomaticPhases();
    }
    if (this.match.phase === "planning" && livingPlayers(this.match).every((player) => player.ready)) {
      this.leavePlanning();
    }
  }

  private leavePlanning(): void {
    if (this.session.roundKind === "pve") {
      this.transitionTo(this.match.clock.roundIndex <= 3 ? "initial_pve" : "combat");
    } else {
      this.transitionTo("pvp_matchmaking");
    }
    this.runAutomaticPhases();
  }

  private runAutomaticPhases(): void {
    let guard = 0;
    while (!this.isBlocked() && this.match.phase !== "final_results") {
      guard += 1;
      if (guard > 256) {
        throw new Error("Phase machine exceeded the automatic transition guard.");
      }
      this.advanceAutomaticPhase();
    }
  }

  private advanceAutomaticPhase(): void {
    switch (this.match.phase) {
      case "setup":
        this.match = {
          ...this.match,
          players: this.match.players.map((player) => ({
            ...player,
            ready: false,
            shop: player.shop.offers.length === 0 ? createPlaceholderShop() : player.shop,
          })),
        };
        this.transitionTo("opening_encounter");
        return;
      case "opening_encounter":
        return;
      case "shop_refresh":
        this.refreshLivingShops();
        this.transitionTo(this.nextPhaseAfterShopRefresh());
        return;
      case "augment_selection":
        this.transitionTo("planning");
        return;
      case "shared_draft":
        return;
      case "pvp_matchmaking":
        this.preparePvpCombats();
        this.transitionTo("combat");
        return;
      case "combat":
      case "initial_pve":
        this.resolvePendingCombats((input) => simulateCombat(input));
        return;
      case "combat_resolution":
        this.applyCombatResolution();
        this.transitionTo(this.session.roundKind === "pve" ? "loot" : "income");
        return;
      case "loot":
        this.applyPveLoot();
        this.transitionTo("income");
        return;
      case "income":
        this.applyIncome();
        this.evaluateProgression();
        this.transitionTo("experience");
        return;
      case "experience":
        this.applyPassiveExperience();
        this.evaluateProgression();
        this.transitionTo("elimination");
        return;
      case "elimination":
        this.applyElimination();
        if (livingPlayers(this.match).length <= 1) {
          this.completeMatch();
          return;
        }
        this.transitionTo("stage_transition");
        return;
      case "stage_transition":
        this.applyStageTransition();
        return;
      case "lobby":
      case "planning":
      case "final_results":
        return;
    }
  }

  private refreshLivingShops(): void {
    let pool = this.match.sharedPool;
    const players = this.match.players.map((player) => {
      if (player.eliminated) {
        return player;
      }
      const refreshed = refreshShop({
        player,
        pool,
        champions: this.session.champions,
        seed: this.nextShopSeed(player.playerId, "refresh"),
      });
      if (!refreshed.ok) {
        throw new Error(refreshed.reason);
      }
      pool = refreshed.value.pool;
      return refreshed.value.player;
    });
    this.match = { ...this.match, players, sharedPool: pool };
    for (const player of livingPlayers(this.match)) {
      this.applyShopGuarantee(player.playerId);
    }
  }

  private nextPhaseAfterShopRefresh(): MatchPhase {
    if (this.session.roundKind === "augment") {
      return "augment_selection";
    }
    if (this.session.roundKind === "carousel") {
      return "shared_draft";
    }
    return "planning";
  }

  private lookupStats(championId: ChampionId): ChampionCombatStats {
    const stats = this.session.combatStatsByChampionId[championId];
    if (stats === undefined) {
      throw new Error(`No combat stats for champion '${championId}'.`);
    }
    return stats;
  }

  private statsLookup(): CombatStatsLookup {
    return (championId) => this.lookupStats(championId);
  }

  private preparePvpCombats(): void {
    const living = livingPlayers(this.match);
    const order = shuffleInPlace(
      living.map((player) => player.playerId),
      this.session.rng.fork(`matchmaking-${this.match.clock.roundIndex}`),
    );
    const pending: PendingCombat[] = [];
    for (let index = 0; index + 1 < order.length; index += 2) {
      const attackerId = order[index];
      const defenderId = order[index + 1];
      if (attackerId === undefined || defenderId === undefined) {
        throw new Error("Matchmaking produced an incomplete pair.");
      }
      pending.push(this.createPendingCombat("pvp", attackerId, defenderId, null));
    }
    if (order.length % 2 === 1) {
      const attackerId = order[order.length - 1];
      if (attackerId === undefined) {
        throw new Error("Matchmaking lost the unpaired player.");
      }
      const ghostSource = living.find((player) => player.playerId !== attackerId) ?? living[0];
      if (ghostSource === undefined) {
        throw new Error("Ghost pairing requires another living player.");
      }
      pending.push(this.createPendingCombat("ghost", attackerId, ghostSource.playerId, ghostSource.playerId));
    }
    this.session.pendingCombats = pending;
    this.session.submittedCombats = new Map();
    for (const combat of pending) {
      this.emit({
        type: "combat_started",
        priority: "high",
        payload: {
          attackerId: combat.attackerId,
          defenderId: combat.defenderId,
          seed: combat.input.seed,
        },
      });
    }
  }

  private preparePveCombats(): void {
    const pending = livingPlayers(this.match).map((player) =>
      this.createPendingCombat("pve", player.playerId, pveOpponentId(this.match.clock.roundIndex), null),
    );
    this.session.pendingCombats = pending;
    this.session.submittedCombats = new Map();
    const encounter = describePveEncounter(
      this.match.clock.stageLabel,
      Math.floor(this.match.clock.roundIndex / 7) + 1,
      (this.match.clock.roundIndex % 7) + 1,
    );
    this.session.pveEncounterId = encounter.id;
    for (const combat of pending) {
      this.emit({
        type: "combat_started",
        priority: "high",
        payload: {
          attackerId: combat.attackerId,
          defenderId: combat.defenderId,
          seed: combat.input.seed,
        },
      });
    }
  }

  private createPendingCombat(
    kind: PendingCombat["kind"],
    attackerId: PlayerId,
    defenderId: PlayerId,
    ghostSourceId: PlayerId | null,
  ): PendingCombat {
    const attacker = this.requirePlayer(attackerId);
    const lookup = this.statsLookup();
    const defenderSnapshot =
      kind === "pve"
        ? {
            playerId: defenderId,
            units: snapshotPveEncounter(
              describePveEncounter(
                this.match.clock.stageLabel,
                Math.floor(this.match.clock.roundIndex / 7) + 1,
                (this.match.clock.roundIndex % 7) + 1,
              ),
              this.match.clock.roundIndex,
              sanitizeIdFragment(attackerId),
            ),
          }
        : snapshotBoard(
            {
              ...this.requirePlayer(ghostSourceId ?? defenderId),
              playerId: defenderId,
              board: this.requirePlayer(ghostSourceId ?? defenderId).board,
            },
            lookup,
          );
    const seed = `${this.match.seed}::combat::${this.match.clock.roundIndex}::${attackerId}::${defenderId}::${this.session.rng.fork(`combat-${attackerId}-${defenderId}`).nextUint32()}`;
    return {
      combatId: `${this.match.clock.roundIndex}:${kind}:${attackerId}:${defenderId}`,
      kind,
      attackerId,
      defenderId,
      ghostSourceId,
      input: buildCombatInput(this.match, snapshotBoard(attacker, lookup), defenderSnapshot, seed),
    };
  }

  private recordCombatResult(combatId: string, rawResult: unknown): void {
    const pending = this.session.pendingCombats.find((combat) => combat.combatId === combatId);
    if (pending === undefined) {
      throw new Error(`Unknown pending combat '${combatId}'.`);
    }
    if (this.session.submittedCombats.has(combatId)) {
      throw new Error(`Combat '${combatId}' already has a submitted result.`);
    }
    const result = parseCombatResult(rawResult);
    this.session.submittedCombats.set(combatId, result);
    this.session.combatResults.push({ combatId, result });
    this.session.actions.push({ kind: "combat_result", combatId, result });
  }

  private applyCombatResolution(): void {
    for (const pending of this.session.pendingCombats) {
      const result = this.session.submittedCombats.get(pending.combatId);
      if (result === undefined) {
        throw new Error(`Missing combat result for '${pending.combatId}'.`);
      }
      this.applyOneCombat(pending, result);
      const winnerId =
        result.winner === "draw"
          ? null
          : result.winner === "attacker"
            ? pending.attackerId
            : pending.kind === "pve"
              ? pending.defenderId
              : pending.defenderId;
      this.emit({
        type: "combat_ended",
        priority: "high",
        payload: {
          winnerId: pending.kind === "pve" && result.winner !== "attacker" ? null : winnerId,
          durationTicks: result.durationTicks,
          stateHash: result.finalStateHash,
        },
      });
    }
    this.session.pendingCombats = [];
    this.session.submittedCombats = new Map();
    this.evaluateProgression();
  }

  private applyOneCombat(pending: PendingCombat, result: CombatResult): void {
    if (pending.kind === "pve") {
      const player = this.requirePlayer(pending.attackerId);
      const won = result.winner === "attacker";
      const damageTaken = won ? 0 : result.playerDamage;
      this.match = replacePlayer(this.match, {
        ...player,
        health: player.health - damageTaken,
        combatHistory: [
          ...player.combatHistory,
          {
            roundIndex: this.match.clock.roundIndex,
            opponentId: null,
            outcome: "pve",
            damageDealt: 0,
            damageTaken,
          },
        ],
      });
      this.recordCombatProgress(pending.attackerId, won, damageTaken, 0);
      return;
    }

    const attacker = this.requirePlayer(pending.attackerId);
    if (pending.kind === "ghost") {
      const attackerWon = result.winner === "attacker";
      const draw = result.winner === "draw";
      const damageTaken = attackerWon ? 0 : result.playerDamage;
      this.match = replacePlayer(this.match, {
        ...attacker,
        health: attacker.health - damageTaken,
        streak: draw
          ? attacker.streak
          : nextStreak(attacker.streak, attackerWon ? "win" : "loss"),
        combatHistory: [
          ...attacker.combatHistory,
          {
            roundIndex: this.match.clock.roundIndex,
            opponentId: pending.ghostSourceId,
            outcome: "ghost",
            damageDealt: attackerWon ? result.playerDamage : 0,
            damageTaken,
          },
        ],
      });
      this.recordCombatProgress(pending.attackerId, attackerWon, damageTaken, attackerWon ? result.playerDamage : 0);
      return;
    }

    const defender = this.requirePlayer(pending.defenderId);
    const attackerWon = result.winner === "attacker";
    const defenderWon = result.winner === "defender";
    const draw = result.winner === "draw";
    const attackerDamage = attackerWon ? 0 : result.playerDamage;
    const defenderDamage = defenderWon ? 0 : result.playerDamage;
    this.match = replacePlayer(this.match, {
      ...attacker,
      health: attacker.health - attackerDamage,
      streak: draw ? attacker.streak : nextStreak(attacker.streak, attackerWon ? "win" : "loss"),
      combatHistory: [
        ...attacker.combatHistory,
        {
          roundIndex: this.match.clock.roundIndex,
          opponentId: defender.playerId,
          outcome: draw ? "draw" : attackerWon ? "win" : "loss",
          damageDealt: attackerWon ? result.playerDamage : 0,
          damageTaken: attackerDamage,
        },
      ],
    });
    const defenderAfterAttacker = this.requirePlayer(pending.defenderId);
    this.match = replacePlayer(this.match, {
      ...defenderAfterAttacker,
      health: defenderAfterAttacker.health - defenderDamage,
      streak: draw
        ? defenderAfterAttacker.streak
        : nextStreak(defenderAfterAttacker.streak, defenderWon ? "win" : "loss"),
      combatHistory: [
        ...defenderAfterAttacker.combatHistory,
        {
          roundIndex: this.match.clock.roundIndex,
          opponentId: attacker.playerId,
          outcome: draw ? "draw" : defenderWon ? "win" : "loss",
          damageDealt: defenderWon ? result.playerDamage : 0,
          damageTaken: defenderDamage,
        },
      ],
    });
    this.recordCombatProgress(
      attacker.playerId,
      attackerWon,
      attackerDamage,
      attackerWon ? result.playerDamage : 0,
    );
    this.recordCombatProgress(
      defender.playerId,
      defenderWon,
      defenderDamage,
      defenderWon ? result.playerDamage : 0,
    );
  }

  private applyIncome(): void {
    this.match = {
      ...this.match,
      players: this.match.players.map((player) => {
        if (player.eliminated) {
          return player;
        }
        const last = player.combatHistory[player.combatHistory.length - 1];
        const outcome = incomeOutcome(last, this.match.clock.roundIndex);
        const income = computeRoundIncome({
          goldHeld: player.gold,
          stageLabel: this.match.clock.stageLabel,
          outcome,
          streak: player.streak,
        });
        this.recordInterestProgress(player, income.interest);
        return { ...player, gold: player.gold + income.totalKnown };
      }),
    };
  }

  private applyPassiveExperience(): void {
    this.match = {
      ...this.match,
      players: this.match.players.map((player) => {
        if (player.eliminated) {
          return player;
        }
        const granted = grantPassiveExperience(player);
        if (!granted.ok) {
          throw new Error(granted.reason);
        }
        return granted.value;
      }),
    };
  }

  private applyElimination(): void {
    const dying = livingPlayers(this.match)
      .filter((player) => player.health <= 0)
      .sort((left, right) => {
        if (left.health !== right.health) {
          return left.health - right.health;
        }
        return left.playerId.localeCompare(right.playerId);
      });
    if (dying.length === 0) {
      return;
    }
    const remainingAfter = livingPlayers(this.match).length - dying.length;
    dying.forEach((player, index) => {
      const placement = remainingAfter + dying.length - index;
      const current = this.requirePlayer(player.playerId);
      const released = releaseEliminatedPlayer({
        player: current,
        pool: this.match.sharedPool,
        champions: this.session.champions,
      });
      if (!released.ok) {
        throw new Error(released.reason);
      }
      this.match = {
        ...replacePlayer(this.match, {
          ...released.value.player,
          health: Math.min(current.health, 0),
          eliminated: true,
          placement,
          ready: false,
        }),
        sharedPool: released.value.pool,
        activePlayerIds: this.match.activePlayerIds.filter((id) => id !== player.playerId),
        eliminatedPlayerIds: [...this.match.eliminatedPlayerIds, player.playerId],
      };
      this.emit({
        type: "player_eliminated",
        priority: "high",
        owner: { kind: "player", playerId: player.playerId },
        payload: { playerId: player.playerId, placement },
      });
    });
  }

  private applyStageTransition(): void {
    const nextIndex = this.match.clock.roundIndex + 1;
    if (nextIndex >= MATCH_ASSUMPTIONS.maxRounds || livingPlayers(this.match).length <= 1) {
      this.completeMatch();
      return;
    }
    const round = describeRound(nextIndex);
    this.session.roundKind = round.kind;
    this.match = {
      ...this.match,
      clock: {
        roundIndex: nextIndex,
        stageLabel: round.stageLabel,
        phaseStartedAtMs: null,
        phaseDurationMs: null,
      },
      players: this.match.players.map((player) => ({ ...player, ready: false })),
    };
    this.transitionTo("shop_refresh");
  }

  private completeMatch(): void {
    const remaining = livingPlayers(this.match).sort((left, right) => {
      if (left.health !== right.health) {
        return right.health - left.health;
      }
      return left.playerId.localeCompare(right.playerId);
    });
    remaining.forEach((player, index) => {
      this.match = replacePlayer(this.match, {
        ...this.requirePlayer(player.playerId),
        placement: index + 1,
      });
    });
    const placedWinner = this.match.players.find((player) => player.placement === 1);
    const winner = remaining[0] ?? placedWinner;
    this.match = {
      ...this.match,
      winnerId: winner?.playerId ?? null,
      activePlayerIds: remaining[0] === undefined ? [] : [remaining[0].playerId],
    };
    const placements = [...this.match.players]
      .map((player) => ({
        playerId: player.playerId,
        placement: player.placement ?? MATCH_ASSUMPTIONS.playerCount,
      }))
      .sort((left, right) => left.placement - right.placement);
    this.transitionTo("final_results");
    this.emit({
      type: "match_completed",
      priority: "system",
      payload: { placements },
    });
  }

  private transitionTo(phase: MatchPhase): void {
    if (this.match.phase === phase) {
      return;
    }
    const from = this.match.phase;
    this.match = { ...this.match, phase };
    this.emit({
      type: "phase_changed",
      priority: "system",
      payload: { from, to: phase },
    });
    if (phase === "planning") {
      this.match = {
        ...this.match,
        players: this.match.players.map((player) => ({ ...player, ready: player.eliminated })),
      };
      for (const player of this.match.players) {
        const current = this.progressionFor(player.playerId);
        this.session.progressionByPlayer.set(player.playerId, { ...current, planningRerolls: 0 });
      }
    }
    if (phase === "opening_encounter") {
      this.beginOpeningEncounter();
    }
    if (phase === "shared_draft") {
      this.beginSharedDraft();
    }
    if (phase === "combat" || phase === "initial_pve") {
      if (this.session.roundKind === "pve") {
        this.preparePveCombats();
      }
    }
  }

  private emit(draft: EventDraft): void {
    const event = gameEventSchema.parse(nextEvent(this.match, this.session.eventSequence, draft));
    this.session.events.push(event);
    this.session.eventSequence += 1;
  }

  private requirePlayer(playerId: PlayerId): PlayerState {
    const player = this.match.players.find((entry) => entry.playerId === playerId);
    if (player === undefined) {
      throw new Error(`Unknown player '${playerId}'.`);
    }
    return player;
  }

  private progressionFor(playerId: PlayerId | string): PlayerProgressionState {
    const current = this.session.progressionByPlayer.get(playerId);
    if (current !== undefined) {
      return current;
    }
    const created = emptyPlayerProgression();
    this.session.progressionByPlayer.set(playerId, created);
    return created;
  }

  private beginOpeningEncounter(): void {
    this.session.openingEncounterResolved = false;
    const rng = this.session.rng.fork(`opening-${this.match.seed}`);
    const encounter =
      CINDERWELL_OPENING_ENCOUNTERS[rng.nextInt(CINDERWELL_OPENING_ENCOUNTERS.length)];
    if (encounter === undefined) {
      throw new Error("Opening encounter catalogue is empty.");
    }
    this.session.openingEncounter = {
      encounterId: encounter.id,
      name: encounter.name,
      optionIds: encounter.options.map((option) => option.id),
    };
    for (const player of this.match.players) {
      this.session.progressionByPlayer.set(player.playerId, {
        ...this.progressionFor(player.playerId),
        openingChoiceId: null,
      });
    }
    this.match = {
      ...this.match,
      players: this.match.players.map((player) => ({
        ...player,
        encounterState: {
          ...player.encounterState,
          encounterId: asEncounterId(encounter.id),
        },
      })),
    };
  }

  private validateEncounterOption(player: PlayerState, optionId: string): string | null {
    if (this.progressionFor(player.playerId).openingChoiceId !== null) {
      return COMMAND_REASONS.noEncounterOption;
    }
    const encounter = CINDERWELL_OPENING_ENCOUNTERS.find(
      (entry) => entry.id === this.session.openingEncounter?.encounterId,
    );
    if (encounter === undefined || !encounter.options.some((option) => option.id === optionId)) {
      return COMMAND_REASONS.noEncounterOption;
    }
    return null;
  }

  private chooseEncounterOption(player: PlayerState, optionId: string): void {
    this.session.progressionByPlayer.set(player.playerId, {
      ...this.progressionFor(player.playerId),
      openingChoiceId: optionId,
    });
  }

  private applyDefaultOpeningChoices(): void {
    const first = this.session.openingEncounter?.optionIds[0];
    if (first === undefined) {
      return;
    }
    for (const player of livingPlayers(this.match)) {
      if (this.progressionFor(player.playerId).openingChoiceId === null) {
        this.chooseEncounterOption(player, first);
      }
    }
  }

  private finishOpeningEncounter(): void {
    if (this.session.openingEncounterResolved) {
      return;
    }
    const encounter = CINDERWELL_OPENING_ENCOUNTERS.find(
      (entry) => entry.id === this.session.openingEncounter?.encounterId,
    );
    if (encounter === undefined) {
      throw new Error("Opening encounter is missing.");
    }
    for (const player of livingPlayers(this.match)) {
      const choiceId = this.progressionFor(player.playerId).openingChoiceId;
      const option = encounter.options.find((entry) => entry.id === choiceId);
      if (option === undefined) {
        throw new Error(`Player '${player.playerId}' has no opening encounter choice.`);
      }
      this.applyOpeningEffect(player.playerId, option.effect);
      const current = this.requirePlayer(player.playerId);
      this.match = replacePlayer(this.match, {
        ...current,
        encounterState: {
          encounterId: asEncounterId(encounter.id),
          completedEncounterIds: [...current.encounterState.completedEncounterIds, asEncounterId(encounter.id)],
        },
      });
    }
    this.session.openingEncounterResolved = true;
    this.evaluateProgression();
    this.transitionTo("income");
    this.runAutomaticPhases();
  }

  private applyOpeningEffect(
    playerId: PlayerId,
    effect: (typeof CINDERWELL_OPENING_ENCOUNTERS)[number]["options"][number]["effect"],
  ): void {
    const player = this.requirePlayer(playerId);
    if (effect.kind === "gold") {
      const granted = grantGold(player.gold, effect.amount);
      if (!granted.ok) {
        throw new Error(granted.reason);
      }
      this.match = replacePlayer(this.match, { ...player, gold: granted.value });
      return;
    }
    if (effect.kind === "experience") {
      const granted = applyExperience(player, effect.amount);
      if (!granted.ok) {
        throw new Error(granted.reason);
      }
      this.match = replacePlayer(this.match, granted.value);
      return;
    }
    if (effect.kind === "free_rerolls") {
      const granted = grantFreeRerolls(player, effect.amount);
      if (!granted.ok) {
        throw new Error(granted.reason);
      }
      this.match = replacePlayer(this.match, granted.value);
      return;
    }
    this.grantChampionOfCost(playerId, effect.cost);
  }

  private grantChampionOfCost(playerId: PlayerId, cost: number): void {
    const player = this.requirePlayer(playerId);
    const slot = firstEmptyBenchSlot(player);
    const eligible = this.session.champions.filter(
      (champion) =>
        champion.cost === cost &&
        (!champion.unlockable || player.unlockProgress.unlockedChampionIds.includes(champion.id)) &&
        remainingCopies(this.match.sharedPool, champion.id) > 0,
    );
    if (slot === null || eligible.length === 0) {
      const granted = grantGold(player.gold, 1);
      if (!granted.ok) {
        throw new Error(granted.reason);
      }
      this.match = replacePlayer(this.match, { ...player, gold: granted.value });
      return;
    }
    const rng = this.session.rng.fork(`grant-${playerId}-${this.match.clock.roundIndex}-${cost}`);
    const champion = eligible[rng.nextInt(eligible.length)];
    if (champion === undefined) {
      return;
    }
    const taken = takePoolCopies(this.match.sharedPool, champion.id, 1);
    if (!taken.ok) {
      throw new Error(taken.reason);
    }
    this.session.unitCounter += 1;
    this.match = {
      ...replacePlayer(this.match, {
        ...player,
        bench: [
          ...player.bench,
          {
            instanceId: asUnitInstanceId(`unit-${this.session.unitCounter}`),
            championId: champion.id,
            starLevel: 1,
            location: "bench",
            hex: null,
            benchSlot: slot,
            itemIds: [],
            ownerId: player.playerId,
          },
        ],
      }),
      sharedPool: taken.value,
    };
  }

  private beginSharedDraft(): void {
    for (const player of this.match.players) {
      this.session.progressionByPlayer.set(player.playerId, {
        ...this.progressionFor(player.playerId),
        draftOfferIndex: null,
      });
    }
    const built = buildSharedDraft({
      players: this.match.players,
      champions: this.session.champions,
      pool: this.match.sharedPool,
      stage: Math.floor(this.match.clock.roundIndex / 7) + 1,
      rng: this.session.rng.fork(`draft-${this.match.clock.roundIndex}`),
    });
    this.session.sharedDraft = built.session;
    this.match = { ...this.match, sharedPool: built.pool };
  }

  private validateDraftPick(player: PlayerState, offerIndex: number): string | null {
    const draft = this.session.sharedDraft;
    if (draft === null) {
      return COMMAND_REASONS.noDraftOffer;
    }
    if (this.progressionFor(player.playerId).draftOfferIndex !== null) {
      return COMMAND_REASONS.noDraftOffer;
    }
    if (!draft.releasedPlayerIds.includes(player.playerId)) {
      return COMMAND_REASONS.noDraftOffer;
    }
    const offer = draft.offers.find((entry) => entry.offerIndex === offerIndex);
    if (offer === undefined || offer.takenByPlayerId !== null) {
      return COMMAND_REASONS.noDraftOffer;
    }
    if (firstEmptyBenchSlot(player) === null) {
      return COMMAND_REASONS.benchFull;
    }
    return null;
  }

  private applyDraftPick(player: PlayerState, offerIndex: number): void {
    const draft = this.session.sharedDraft;
    if (draft === null) {
      throw new Error("Shared draft is missing.");
    }
    const offer = draft.offers.find((entry) => entry.offerIndex === offerIndex);
    if (offer === undefined) {
      throw new Error("Draft offer is missing.");
    }
    const slot = firstEmptyBenchSlot(player);
    if (slot === null) {
      throw new Error("Bench is full.");
    }
    this.session.unitCounter += 1;
    this.match = replacePlayer(this.match, {
      ...player,
      bench: [
        ...player.bench,
        {
          instanceId: asUnitInstanceId(`unit-${this.session.unitCounter}`),
          championId: asChampionId(offer.championId),
          starLevel: 1,
          location: "bench",
          hex: null,
          benchSlot: slot,
          itemIds: [],
          ownerId: player.playerId,
        },
      ],
    });
    const offers = draft.offers.map((entry) =>
      entry.offerIndex === offerIndex ? { ...entry, takenByPlayerId: player.playerId } : entry,
    );
    const completed = offers.filter((entry) => entry.takenByPlayerId !== null).length;
    const pickOrderPlayers = draft.pickOrder.map((playerId) => this.requirePlayer(playerId));
    this.session.sharedDraft = {
      offers,
      pickOrder: draft.pickOrder,
      releasedPlayerIds: releasedDraftPlayers(pickOrderPlayers, completed),
    };
    this.session.progressionByPlayer.set(player.playerId, {
      ...withCounter(this.progressionFor(player.playerId), "glassroad", 1),
      draftOfferIndex: offerIndex,
    });
  }

  private applyDefaultDraftPicks(): void {
    let guard = 0;
    while (livingPlayers(this.match).some((player) => this.progressionFor(player.playerId).draftOfferIndex === null)) {
      guard += 1;
      if (guard > 32) {
        throw new Error("Shared draft default picks exceeded the guard.");
      }
      const draft = this.session.sharedDraft;
      if (draft === null) {
        return;
      }
      let progressed = false;
      for (const playerId of draft.releasedPlayerIds) {
        const player = this.requirePlayer(playerId);
        if (player.eliminated || this.progressionFor(player.playerId).draftOfferIndex !== null) {
          continue;
        }
        const offer = draft.offers.find((entry) => entry.takenByPlayerId === null);
        if (offer === undefined || firstEmptyBenchSlot(player) === null) {
          this.session.progressionByPlayer.set(player.playerId, {
            ...this.progressionFor(player.playerId),
            draftOfferIndex: -1,
          });
          progressed = true;
          continue;
        }
        this.applyDraftPick(player, offer.offerIndex);
        progressed = true;
        break;
      }
      if (!progressed) {
        for (const player of livingPlayers(this.match)) {
          if (this.progressionFor(player.playerId).draftOfferIndex === null) {
            this.session.progressionByPlayer.set(player.playerId, {
              ...this.progressionFor(player.playerId),
              draftOfferIndex: -1,
            });
          }
        }
      }
    }
  }

  private finishSharedDraft(): void {
    const draft = this.session.sharedDraft;
    if (draft !== null) {
      let pool = this.match.sharedPool;
      for (const offer of draft.offers) {
        if (offer.takenByPlayerId !== null) {
          continue;
        }
        const returned = returnPoolCopies(
          pool,
          asChampionId(offer.championId),
          1,
          this.session.champions,
        );
        if (!returned.ok) {
          throw new Error(returned.reason);
        }
        pool = returned.value;
      }
      this.match = { ...this.match, sharedPool: pool };
    }
    this.session.sharedDraft = null;
    this.evaluateProgression();
    this.transitionTo("planning");
    this.runAutomaticPhases();
  }

  private maybeAutoAdvanceFromInteractive(): void {
    if (
      this.match.phase === "opening_encounter" &&
      livingPlayers(this.match).every((player) => this.progressionFor(player.playerId).openingChoiceId !== null)
    ) {
      this.finishOpeningEncounter();
    }
    if (
      this.match.phase === "shared_draft" &&
      livingPlayers(this.match).every((player) => this.progressionFor(player.playerId).draftOfferIndex !== null)
    ) {
      this.finishSharedDraft();
    }
  }

  private applyShopGuarantee(playerId: PlayerId): void {
    const progression = this.progressionFor(playerId);
    const championId = progression.pendingShopGuaranteeIds[0];
    if (championId === undefined) {
      return;
    }
    const player = this.requirePlayer(playerId);
    if (player.shop.locked) {
      return;
    }
    if (player.shop.offers.some((offer) => offer.championId === championId)) {
      this.session.progressionByPlayer.set(playerId, {
        ...progression,
        pendingShopGuaranteeIds: progression.pendingShopGuaranteeIds.slice(1),
      });
      return;
    }
    const champion = this.session.champions.find((entry) => entry.id === championId);
    if (champion === undefined) {
      return;
    }
    const rightmost = player.shop.offers.reduce(
      (best, offer) => (offer.slotIndex > best.slotIndex ? offer : best),
      player.shop.offers[0] ?? { slotIndex: 0, championId: null, cost: null, sold: false },
    );
    let pool = this.match.sharedPool;
    if (rightmost.championId !== null && !rightmost.sold) {
      const returned = returnPoolCopies(pool, rightmost.championId, 1, this.session.champions);
      if (!returned.ok) {
        throw new Error(returned.reason);
      }
      pool = returned.value;
    }
    if (remainingCopies(pool, champion.id) <= 0) {
      this.match = { ...this.match, sharedPool: pool };
      return;
    }
    const taken = takePoolCopies(pool, champion.id, 1);
    if (!taken.ok) {
      throw new Error(taken.reason);
    }
    const offers = player.shop.offers.map((offer) =>
      offer.slotIndex === rightmost.slotIndex
        ? { slotIndex: offer.slotIndex, championId: champion.id, cost: computeBuyCost(champion.cost), sold: false }
        : offer,
    );
    this.match = {
      ...replacePlayer(this.match, { ...player, shop: { ...player.shop, offers } }),
      sharedPool: taken.value,
    };
    this.session.progressionByPlayer.set(playerId, {
      ...progression,
      pendingShopGuaranteeIds: progression.pendingShopGuaranteeIds.slice(1),
    });
  }

  private recordCombatProgress(
    playerId: PlayerId,
    won: boolean,
    _damageTaken: number,
    damageDealt: number,
  ): void {
    const player = this.requirePlayer(playerId);
    let progression = this.progressionFor(playerId);
    progression = withSetCounter(progression, "gold_at_end_of_combat", player.gold);
    if (won) {
      progression = withCounter(progression, "hearth_temper", 1);
    }
    for (const unit of player.board) {
      if (!progression.lifetimeFieldedChampionIds.includes(unit.championId)) {
        progression = {
          ...progression,
          lifetimeFieldedChampionIds: [...progression.lifetimeFieldedChampionIds, unit.championId],
        };
      }
    }
    const tideglass = this.session.champions.filter((champion) =>
      champion.traitIds.some((traitId) => traitId === "cinderwell-tideglass"),
    );
    const hearthkeepers = this.session.champions.filter((champion) =>
      champion.traitIds.some((traitId) => traitId === "cinderwell-hearthkeeper"),
    );
    const tideCount = progression.lifetimeFieldedChampionIds.filter((id) =>
      tideglass.some((champion) => champion.id === id),
    ).length;
    const choirCount = progression.lifetimeFieldedChampionIds.filter((id) =>
      hearthkeepers.some((champion) => champion.id === id),
    ).length;
    progression = withSetCounter(progression, "tide_chart", tideCount);
    progression = withSetCounter(progression, "choir_verse", choirCount);
    if (damageDealt > 0) {
      for (const traitId of ["cinderwell-tideglass", "cinderwell-veinrunner"]) {
        if (fieldsTrait({ player, champions: this.session.champions, progression, uniqueTraitIds: CINDERWELL_UNIQUE_TRAIT_IDS }, traitId)) {
          progression = withCounter(progression, `damage_with_${traitId}`, damageDealt);
        }
      }
    }
    this.session.progressionByPlayer.set(playerId, progression);
  }

  private recordInterestProgress(player: PlayerState, interest: number): void {
    if (interest <= 0) {
      return;
    }
    let progression = withCounter(this.progressionFor(player.playerId), "vault_ledger", interest);
    if (
      fieldsTrait(
        {
          player,
          champions: this.session.champions,
          progression,
          uniqueTraitIds: CINDERWELL_UNIQUE_TRAIT_IDS,
        },
        "cinderwell-tideglass",
      )
    ) {
      progression = withCounter(progression, "interest_with_cinderwell-tideglass", interest);
    }
    this.session.progressionByPlayer.set(player.playerId, progression);
  }

  private applyPveLoot(): void {
    const stage = Math.floor(this.match.clock.roundIndex / 7) + 1;
    const row =
      CINDERWELL_LOOT_TABLE.find((entry) => {
        if (stage < entry.minStage) {
          return false;
        }
        return entry.maxStage === null || stage <= entry.maxStage;
      }) ?? CINDERWELL_LOOT_TABLE[0];
    if (row === undefined) {
      return;
    }
    for (const snapshot of livingPlayers(this.match)) {
      const player = this.requirePlayer(snapshot.playerId);
      const last = player.combatHistory[player.combatHistory.length - 1];
      const won = last !== undefined && last.roundIndex === this.match.clock.roundIndex && last.damageTaken === 0;
      const gold = won ? row.winGold : row.lossGold;
      if (gold > 0) {
        const granted = grantGold(player.gold, gold);
        if (!granted.ok) {
          throw new Error(granted.reason);
        }
        this.match = replacePlayer(this.match, {
          ...player,
          gold: granted.value,
        });
      }
      let championId: string | null = null;
      if (won && row.winChampionCost !== null) {
        const before = this.requirePlayer(player.playerId).bench.length;
        this.grantChampionOfCost(player.playerId, row.winChampionCost);
        const after = this.requirePlayer(player.playerId);
        if (after.bench.length > before) {
          championId = after.bench[after.bench.length - 1]?.championId ?? null;
        }
      }
      this.session.progressionByPlayer.set(player.playerId, {
        ...this.progressionFor(player.playerId),
        lastLootGold: gold,
        lastLootChampionId: championId,
      });
    }
    this.evaluateProgression();
  }

  private evaluateProgression(): void {
    for (const player of livingPlayers(this.match)) {
      this.evaluateSetQuests(player.playerId);
      this.evaluateUnlocks(player.playerId);
    }
  }

  private evaluateSetQuests(playerId: PlayerId): void {
    const player = this.requirePlayer(playerId);
    let progression = this.progressionFor(playerId);
    let nextPlayer = player;
    const flags = { ...nextPlayer.unlockProgress.questFlags };
    for (const quest of CINDERWELL_SET_QUESTS) {
      const value = progression.counters[quest.counterId] ?? 0;
      let completedAll = true;
      for (const tier of quest.tiers) {
        const key = `${quest.id}:${tier.threshold}`;
        if (value >= tier.threshold && !progression.completedQuestKeys.includes(key)) {
          if (tier.reward.kind === "gold") {
            const granted = grantGold(nextPlayer.gold, tier.reward.amount);
            if (!granted.ok) {
              throw new Error(granted.reason);
            }
            nextPlayer = { ...nextPlayer, gold: granted.value };
          } else if (tier.reward.kind === "experience") {
            const granted = applyExperience(nextPlayer, tier.reward.amount);
            if (!granted.ok) {
              throw new Error(granted.reason);
            }
            nextPlayer = granted.value;
          } else {
            const granted = grantFreeRerolls(nextPlayer, tier.reward.amount);
            if (!granted.ok) {
              throw new Error(granted.reason);
            }
            nextPlayer = granted.value;
          }
          progression = {
            ...progression,
            completedQuestKeys: [...progression.completedQuestKeys, key],
          };
        }
        if (!progression.completedQuestKeys.includes(key) && value < tier.threshold) {
          completedAll = false;
        }
      }
      if (completedAll) {
        flags[`quest:${quest.id}:complete`] = true;
      }
    }
    this.session.progressionByPlayer.set(playerId, progression);
    this.match = replacePlayer(this.match, {
      ...nextPlayer,
      unlockProgress: {
        ...nextPlayer.unlockProgress,
        questFlags: flags,
      },
    });
  }

  private evaluateUnlocks(playerId: PlayerId): void {
    const player = this.requirePlayer(playerId);
    const ready = unlocksReady(CINDERWELL_UNLOCK_QUESTS, {
      player,
      champions: this.session.champions,
      progression: this.progressionFor(playerId),
      uniqueTraitIds: CINDERWELL_UNIQUE_TRAIT_IDS,
    });
    if (ready.length === 0) {
      return;
    }
    const unlocked = [...player.unlockProgress.unlockedChampionIds];
    const flags = { ...player.unlockProgress.questFlags };
    const pending = [...this.progressionFor(playerId).pendingShopGuaranteeIds];
    for (const quest of ready) {
      unlocked.push(asChampionId(quest.championId));
      flags[`unlock:${quest.championId}`] = true;
      pending.push(quest.championId);
    }
    this.match = replacePlayer(this.match, {
      ...player,
      unlockProgress: {
        unlockedChampionIds: unlocked,
        questFlags: flags,
      },
    });
    this.session.progressionByPlayer.set(playerId, {
      ...this.progressionFor(playerId),
      pendingShopGuaranteeIds: pending,
    });
  }
}

function relocateUnit(unit: UnitInstance, target: UnitInstance): UnitInstance {
  if (target.location === "board" && target.hex !== null) {
    return {
      ...cloneUnit(unit),
      location: "board",
      hex: { q: target.hex.q, r: target.hex.r },
      benchSlot: null,
    };
  }
  return {
    ...cloneUnit(unit),
    location: "bench",
    hex: null,
    benchSlot: target.benchSlot,
  };
}

function nextStreak(
  current: PlayerState["streak"],
  outcome: "win" | "loss" | "none",
): PlayerState["streak"] {
  if (outcome === "none") {
    return current;
  }
  if (current.kind === outcome) {
    return { kind: outcome, length: current.length + 1 };
  }
  return { kind: outcome, length: 1 };
}

function incomeOutcome(
  last: PlayerState["combatHistory"][number] | undefined,
  roundIndex: number,
): "win" | "loss" | "draw" | "pve" | "ghost" {
  if (last === undefined || last.roundIndex !== roundIndex) {
    return "pve";
  }
  if (last.outcome === "ghost") {
    return last.damageTaken === 0 && last.damageDealt > 0 ? "win" : "loss";
  }
  return last.outcome;
}

export function createMatchEngine(request: CreateMatchRequest): MatchEngine {
  return MatchEngine.create(request);
}
