import type { ContentPack } from "@cinderwell/content";
import {
  CombatNotImplementedError,
  simulateCombat,
  type CombatResult,
} from "@cinderwell/combat";
import {
  ENGINE_VERSION,
  PROTOCOL_VERSION,
  gameEventSchema,
  matchStateSchema,
  playerCommandSchema,
  type CommandAck,
  type GameEvent,
  type MatchPhase,
  type MatchState,
  type PlayerCommand,
  type PlayerId,
  type PlayerState,
  type UnitInstance,
} from "@cinderwell/protocol";

import {
  EXPERIENCE_TO_NEXT_LEVEL,
  MATCH_ASSUMPTIONS,
  PASSIVE_EXPERIENCE_PER_ROUND,
  assumedBaseIncome,
  assumedBoardCapacity,
  assumedInterest,
  assumedSellValue,
  assumedStreakGold,
} from "../assumptions.js";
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
  type PendingCombat,
} from "../combat/handoff.js";
import { COMMAND_REASONS } from "../commands/reasons.js";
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
  championCosts: Map<string, number>;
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

    const matchId = asMatchId(
      request.matchId ?? `match-${sanitizeIdFragment(request.seed)}`,
    );
    const playerStates = players.map((player) => createPlayerState(player));
    const round = describeRound(0);
    const pack = request.contentPack;
    const versions = {
      rulesetVersion: pack?.ruleset.rulesetVersion ?? "0.0.0-unfrozen",
      contentVersion: pack?.packVersion ?? "0.0.0-stub",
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
      sharedPool: {
        entries: (pack?.champions ?? []).map((champion) => ({
          championId: champion.id,
          remaining: 0,
        })),
      },
      activePlayerIds: playerStates.map((player) => player.playerId),
      eliminatedPlayerIds: [],
      winnerId: null,
    };

    const session: MutableSession = {
      rng: createSeededRng(request.seed),
      eventSequence: 0,
      unitCounter: 0,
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
      championCosts: indexChampionCosts(pack),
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
    const session: MutableSession = {
      rng: restoreSeededRng(save.seed, save.session.rngState),
      eventSequence: save.session.eventSequence,
      unitCounter: save.session.unitCounter,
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
      championCosts: indexChampionCosts(contentPack),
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
    return hashCanonical(this.match);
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
    if (this.match.phase === "combat" || this.match.phase === "initial_pve") {
      return this.session.pendingCombats.some(
        (combat) => !this.session.submittedCombats.has(combat.combatId),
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
    this.maybeAutoAdvanceFromReady();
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
    this.session.openingEncounterResolved = true;
    this.session.actions.push({ kind: "skip_opening_encounter" });
    this.transitionTo("income");
    this.runAutomaticPhases();
  }

  submitCombatResult(combatId: string, rawResult: unknown): void {
    if (this.match.phase !== "combat" && this.match.phase !== "initial_pve") {
      throw new Error("Combat results can only be submitted during combat.");
    }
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
    if (this.session.pendingCombats.every((combat) => this.session.submittedCombats.has(combat.combatId))) {
      this.transitionTo("combat_resolution");
      this.runAutomaticPhases();
    }
  }

  resolvePendingCombats(resolver: CombatResolver): void {
    if (this.match.phase !== "combat" && this.match.phase !== "initial_pve") {
      throw new Error("Pending combats can only be resolved during combat.");
    }
    for (const pending of [...this.session.pendingCombats]) {
      if (!this.session.submittedCombats.has(pending.combatId)) {
        this.submitCombatResult(pending.combatId, resolver(pending.input));
      }
    }
  }

  tryResolveWithCombatPackage(): boolean {
    try {
      this.resolvePendingCombats((input) => simulateCombat(input));
      return true;
    } catch (error) {
      if (error instanceof CombatNotImplementedError) {
        return false;
      }
      throw error;
    }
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
    this.match = replacePlayer(this.match, {
      ...player,
      bench: [...player.bench, unit],
    });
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
        return COMMAND_REASONS.shopUnavailable;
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
        return COMMAND_REASONS.noDraftOffer;
      case "choose_encounter_option":
        if (this.match.phase !== "opening_encounter") {
          return COMMAND_REASONS.wrongPhase;
        }
        return COMMAND_REASONS.noEncounterOption;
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
        this.match = replacePlayer(this.match, {
          ...player,
          shop: { ...player.shop, locked: command.locked },
        });
        return;
      case "buy_experience":
        this.match = replacePlayer(
          this.match,
          this.applyExperience(
            {
              ...player,
              gold: player.gold - MATCH_ASSUMPTIONS.buyExperienceGold,
            },
            MATCH_ASSUMPTIONS.buyExperienceAmount,
          ),
        );
        return;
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
      default:
        throw new Error(`Validated command '${command.type}' has no apply path.`);
    }
  }

  private buyUnit(player: PlayerState, shopSlotIndex: number): void {
    const offer = player.shop.offers.find((entry) => entry.slotIndex === shopSlotIndex);
    if (offer === undefined || offer.championId === null || offer.cost === null) {
      throw new Error("Buy validation missed an empty shop slot.");
    }
    const slot = firstEmptyBenchSlot(player);
    if (slot === null) {
      throw new Error("Buy validation missed a full bench.");
    }
    this.session.unitCounter += 1;
    const unit: UnitInstance = {
      instanceId: asUnitInstanceId(`unit-${this.session.unitCounter}`),
      championId: offer.championId,
      starLevel: 1,
      location: "bench",
      hex: null,
      benchSlot: slot,
      itemIds: [],
      ownerId: player.playerId,
    };
    this.match = replacePlayer(this.match, {
      ...player,
      gold: player.gold - offer.cost,
      bench: [...player.bench, unit],
      shop: {
        ...player.shop,
        offers: player.shop.offers.map((entry) =>
          entry.slotIndex === shopSlotIndex ? { ...entry, sold: true } : entry,
        ),
      },
    });
  }

  private sellUnit(player: PlayerState, unitInstanceId: string): void {
    const unit = findUnit(player, unitInstanceId);
    if (unit === undefined) {
      throw new Error("Sell validation missed a missing unit.");
    }
    const cost = this.session.championCosts.get(unit.championId) ?? null;
    const value = assumedSellValue(unit.starLevel, cost);
    this.match = replacePlayer(this.match, {
      ...player,
      gold: player.gold + value,
      board: player.board.filter((entry) => entry.instanceId !== unit.instanceId),
      bench: player.bench.filter((entry) => entry.instanceId !== unit.instanceId),
      itemBench: [...player.itemBench, ...unit.itemIds],
    });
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
    return this.match.phase === "planning" || this.match.phase === "shop_refresh";
  }

  private canUseShop(): boolean {
    return this.match.phase === "planning" || this.match.phase === "shop_refresh";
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
        this.session.openingEncounterResolved = true;
        this.transitionTo("income");
        return;
      case "shop_refresh":
        this.match = {
          ...this.match,
          players: this.match.players.map((player) =>
            player.eliminated || player.shop.locked
              ? player
              : { ...player, shop: { ...createPlaceholderShop(), locked: false } },
          ),
        };
        this.transitionTo(this.nextPhaseAfterShopRefresh());
        return;
      case "augment_selection":
        this.transitionTo("planning");
        return;
      case "shared_draft":
        this.transitionTo("planning");
        return;
      case "pvp_matchmaking":
        this.preparePvpCombats();
        this.transitionTo("combat");
        return;
      case "combat":
      case "initial_pve":
        if (
          this.session.pendingCombats.length > 0 &&
          this.session.pendingCombats.every((combat) =>
            this.session.submittedCombats.has(combat.combatId),
          )
        ) {
          this.transitionTo("combat_resolution");
        }
        return;
      case "combat_resolution":
        this.applyCombatResolution();
        this.transitionTo(this.session.roundKind === "pve" ? "loot" : "income");
        return;
      case "loot":
        this.transitionTo("income");
        return;
      case "income":
        this.applyIncome();
        this.transitionTo("experience");
        return;
      case "experience":
        this.applyPassiveExperience();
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

  private nextPhaseAfterShopRefresh(): MatchPhase {
    if (this.session.roundKind === "augment") {
      return "augment_selection";
    }
    if (this.session.roundKind === "carousel") {
      return "shared_draft";
    }
    return "planning";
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
    const defenderUnits =
      kind === "pve"
        ? []
        : this.requirePlayer(ghostSourceId ?? defenderId).board;
    const defenderSnapshot =
      kind === "pve"
        ? { playerId: defenderId, units: [] }
        : snapshotBoard({
            ...this.requirePlayer(ghostSourceId ?? defenderId),
            playerId: defenderId,
            board: defenderUnits,
          });
    const seed = `${this.match.seed}::combat::${this.match.clock.roundIndex}::${attackerId}::${defenderId}::${this.session.rng.fork(`combat-${attackerId}-${defenderId}`).nextUint32()}`;
    return {
      combatId: `${this.match.clock.roundIndex}:${kind}:${attackerId}:${defenderId}`,
      kind,
      attackerId,
      defenderId,
      ghostSourceId,
      input: buildCombatInput(this.match, snapshotBoard(attacker), defenderSnapshot, seed),
    };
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
  }

  private applyIncome(): void {
    this.match = {
      ...this.match,
      players: this.match.players.map((player) => {
        if (player.eliminated) {
          return player;
        }
        const last = player.combatHistory[player.combatHistory.length - 1];
        const winGold =
          last !== undefined &&
          last.roundIndex === this.match.clock.roundIndex &&
          (last.outcome === "win" || (last.outcome === "ghost" && last.damageTaken === 0 && last.damageDealt > 0))
            ? MATCH_ASSUMPTIONS.pvpWinGold
            : 0;
        const streakGold =
          last !== undefined && (last.outcome === "win" || last.outcome === "loss")
            ? assumedStreakGold(player.streak.length)
            : 0;
        const gold =
          player.gold +
          assumedBaseIncome(this.match.clock.roundIndex) +
          assumedInterest(player.gold) +
          streakGold +
          winGold;
        return { ...player, gold };
      }),
    };
  }

  private applyPassiveExperience(): void {
    this.match = {
      ...this.match,
      players: this.match.players.map((player) =>
        player.eliminated ? player : this.applyExperience(player, PASSIVE_EXPERIENCE_PER_ROUND),
      ),
    };
  }

  private applyExperience(player: PlayerState, amount: number): PlayerState {
    let experience = player.experience + amount;
    let level = player.level;
    while (level < MATCH_ASSUMPTIONS.maxLevel) {
      const needed = EXPERIENCE_TO_NEXT_LEVEL[level] ?? 0;
      if (needed <= 0 || experience < needed) {
        break;
      }
      experience -= needed;
      level += 1;
    }
    return { ...player, experience, level };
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
      this.match = replacePlayer(this.match, {
        ...current,
        health: Math.min(current.health, 0),
        eliminated: true,
        placement,
        ready: false,
        board: [],
        bench: [],
      });
      this.match = {
        ...this.match,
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
    }
    if (phase === "opening_encounter") {
      this.session.openingEncounterResolved = false;
      this.match = {
        ...this.match,
        players: this.match.players.map((player) => ({
          ...player,
          encounterState: {
            ...player.encounterState,
            encounterId: asEncounterId("cinderwell-opening-placeholder"),
          },
        })),
      };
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

function indexChampionCosts(pack: ContentPack | undefined): Map<string, number> {
  const costs = new Map<string, number>();
  for (const champion of pack?.champions ?? []) {
    costs.set(champion.id, champion.cost);
  }
  return costs;
}

export function createMatchEngine(request: CreateMatchRequest): MatchEngine {
  return MatchEngine.create(request);
}
