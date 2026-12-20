import { create } from "zustand";
import { unitInstanceIdSchema, type MatchState, type PlayerState, type UnitInstance } from "@cinderwell/protocol";
import type { ArenaUnitView, ArenaViewState } from "@cinderwell/rendering";
import { benchHex } from "@cinderwell/rendering";
import type { BenchSlotModel, MatchHudModel, ShopSlotModel, StandingModel } from "@cinderwell/ui";

import { playCombatPlaybackCues, playMatchCue, unlockMatchAudio } from "./local-match/audio.js";
import { championName } from "./local-match/catalog.js";
import {
  advancePlayback,
  finishPlayback,
  summarizePlayback,
  type CombatPlayback,
} from "./local-match/combat-playback.js";
import { HUMAN_PLAYER_ID, LocalMatchHost } from "./local-match/host.js";

function playNewCombatCues(playback: CombatPlayback): void {
  playCombatPlaybackCues(playback.result.events, playback.audioEventIndex, playback.eventIndex);
  playback.audioEventIndex = playback.eventIndex;
}

function playOutcomeCue(summary: string): void {
  if (summary.startsWith("Victory")) {
    playMatchCue("victory");
  } else if (summary.startsWith("Defeat")) {
    playMatchCue("defeat");
  }
}

interface MatchStore {
  readonly host: LocalMatchHost;
  match: MatchState | null;
  inspectingId: string;
  selectedUnitId: string | null;
  playback: CombatPlayback | null;
  combatSummary: string | null;
  lastError: string | null;
  startMatch: () => void;
  buy: (slotIndex: number) => void;
  refresh: () => void;
  toggleLock: () => void;
  buyXp: () => void;
  sellSelected: () => void;
  selectUnit: (instanceId: string) => void;
  clickBench: (slot: number) => void;
  clickHex: (hex: { q: number; r: number }) => void;
  inspect: (playerId: string) => void;
  fight: () => void;
  tickPlayback: (deltaMs: number) => void;
  skipCombat: () => void;
}

function humanOf(match: MatchState): PlayerState {
  const player = match.players.find((entry) => entry.playerId === HUMAN_PLAYER_ID);
  if (player === undefined) {
    throw new Error("Human player is missing from the match.");
  }
  return player;
}

function asUnitId(instanceId: string) {
  return unitInstanceIdSchema.parse(instanceId);
}

function findOwned(player: PlayerState, instanceId: string): UnitInstance | undefined {
  return (
    player.board.find((unit) => unit.instanceId === instanceId) ??
    player.bench.find((unit) => unit.instanceId === instanceId)
  );
}

export const useMatchStore = create<MatchStore>((set, get) => ({
  host: new LocalMatchHost(),
  match: null,
  inspectingId: HUMAN_PLAYER_ID,
  selectedUnitId: null,
  playback: null,
  combatSummary: null,
  lastError: null,

  startMatch: () => {
    void unlockMatchAudio();
    const host = new LocalMatchHost();
    const match = host.start("cinderwell-local-slice");
    set({
      host,
      match,
      inspectingId: HUMAN_PLAYER_ID,
      selectedUnitId: null,
      playback: null,
      combatSummary: null,
      lastError: null,
    });
  },

  buy: (slotIndex) => {
    const { host } = get();
    const ack = host.issueHuman({ type: "buy_unit", shopSlotIndex: slotIndex });
    if (ack.accepted) {
      playMatchCue("buy");
    }
    set({ match: host.getState(), lastError: host.lastError, selectedUnitId: null });
  },

  refresh: () => {
    const { host } = get();
    const ack = host.issueHuman({ type: "refresh_shop" });
    if (ack.accepted) {
      playMatchCue("shop_refresh");
    }
    set({ match: host.getState(), lastError: host.lastError });
  },

  toggleLock: () => {
    const { host, match } = get();
    if (match === null) {
      return;
    }
    host.issueHuman({ type: "set_shop_lock", locked: !humanOf(match).shop.locked });
    set({ match: host.getState(), lastError: host.lastError });
  },

  buyXp: () => {
    const { host } = get();
    host.issueHuman({ type: "buy_experience" });
    set({ match: host.getState(), lastError: host.lastError });
  },

  sellSelected: () => {
    const { host, selectedUnitId } = get();
    if (selectedUnitId === null) {
      set({ lastError: "Select a unit to sell." });
      return;
    }
    const ack = host.issueHuman({ type: "sell_unit", unitInstanceId: asUnitId(selectedUnitId) });
    if (ack.accepted) {
      playMatchCue("sell");
    }
    set({ match: host.getState(), lastError: host.lastError, selectedUnitId: null });
  },

  selectUnit: (instanceId) => {
    set({ selectedUnitId: instanceId });
  },

  clickBench: (slot) => {
    const { match, selectedUnitId, playback, host } = get();
    if (match === null || playback !== null) {
      return;
    }
    const human = humanOf(match);
    const occupant = human.bench.find((unit) => unit.benchSlot === slot);
    if (selectedUnitId === null) {
      set({ selectedUnitId: occupant?.instanceId ?? null });
      return;
    }
    if (occupant !== undefined && occupant.instanceId !== selectedUnitId) {
      host.issueHuman({
        type: "swap_units",
        firstUnitInstanceId: asUnitId(selectedUnitId),
        secondUnitInstanceId: occupant.instanceId,
      });
    } else {
      host.issueHuman({
        type: "move_unit",
        unitInstanceId: asUnitId(selectedUnitId),
        destination: { kind: "bench", benchSlot: slot },
      });
    }
    set({ match: host.getState(), lastError: host.lastError, selectedUnitId: null });
  },

  clickHex: (hex) => {
    const { match, selectedUnitId, playback, host, inspectingId } = get();
    if (match === null || playback !== null || inspectingId !== HUMAN_PLAYER_ID) {
      return;
    }
    const human = humanOf(match);
    const occupant = human.board.find((unit) => unit.hex !== null && unit.hex.q === hex.q && unit.hex.r === hex.r);
    if (selectedUnitId === null) {
      set({ selectedUnitId: occupant?.instanceId ?? null });
      return;
    }
    if (occupant !== undefined && occupant.instanceId !== selectedUnitId) {
      host.issueHuman({
        type: "swap_units",
        firstUnitInstanceId: asUnitId(selectedUnitId),
        secondUnitInstanceId: occupant.instanceId,
      });
    } else {
      host.issueHuman({
        type: "move_unit",
        unitInstanceId: asUnitId(selectedUnitId),
        destination: { kind: "board", hex },
      });
    }
    set({ match: host.getState(), lastError: host.lastError, selectedUnitId: null });
  },

  inspect: (playerId) => {
    set({ inspectingId: playerId, selectedUnitId: null });
  },

  fight: () => {
    const { host } = get();
    const capture = host.fight();
    if (capture.playback !== null) {
      playMatchCue("combat_start");
    }
    set({
      match: capture.playback === null ? host.getState() : capture.snapshot,
      playback: capture.playback,
      combatSummary: capture.playback === null ? capture.summary : "Combat playback from simulated result",
      lastError: host.lastError,
      selectedUnitId: null,
      inspectingId: HUMAN_PLAYER_ID,
    });
  },

  tickPlayback: (deltaMs) => {
    const { playback, host } = get();
    if (playback === null || playback.finished) {
      return;
    }
    const ticks = Math.max(1, Math.round(deltaMs / 50));
    advancePlayback(playback, playback.tick + ticks);
    playNewCombatCues(playback);
    if (playback.finished) {
      const summary = summarizePlayback(playback, HUMAN_PLAYER_ID);
      playOutcomeCue(summary);
      set({
        playback: null,
        combatSummary: summary,
        match: host.getState(),
      });
      return;
    }
    set({ playback: { ...playback, units: [...playback.units] } });
  },

  skipCombat: () => {
    const { playback, host } = get();
    if (playback === null) {
      return;
    }
    finishPlayback(playback);
    playNewCombatCues(playback);
    const summary = summarizePlayback(playback, HUMAN_PLAYER_ID);
    playOutcomeCue(summary);
    set({
      playback: null,
      combatSummary: summary,
      match: host.getState(),
    });
  },
}));

export function viewedPlayer(match: MatchState, inspectingId: string): PlayerState {
  return match.players.find((player) => player.playerId === inspectingId) ?? humanOf(match);
}

export function buildHud(
  match: MatchState,
  lastError: string | null,
  combatSummary: string | null,
  inspectingId: string,
  fighting = false,
): MatchHudModel {
  const human = humanOf(match);
  const inspecting = viewedPlayer(match, inspectingId);
  return {
    stageLabel: match.clock.stageLabel,
    phase: fighting ? "combat" : match.phase,
    gold: human.gold,
    level: human.level,
    experience: human.experience,
    health: human.health,
    shopLocked: human.shop.locked,
    freeRerolls: human.shop.freeRerolls,
    lastError,
    combatSummary,
    canAct: match.phase === "planning" && !human.eliminated,
    inspectingName: inspectingId === HUMAN_PLAYER_ID ? null : inspecting.displayName,
  };
}

export function buildShop(match: MatchState): ShopSlotModel[] {
  const human = humanOf(match);
  return human.shop.offers.map((offer) => ({
    slotIndex: offer.slotIndex,
    championName: offer.championId === null ? null : championName(offer.championId),
    cost: offer.cost,
    sold: offer.sold,
    affordable: offer.cost !== null && offer.cost <= human.gold,
  }));
}

export function buildBench(match: MatchState, selectedUnitId: string | null): BenchSlotModel[] {
  const human = humanOf(match);
  return Array.from({ length: 9 }, (_, slot) => {
    const unit = human.bench.find((entry) => entry.benchSlot === slot);
    return {
      slot,
      instanceId: unit?.instanceId ?? null,
      championName: unit === undefined ? null : championName(unit.championId),
      starLevel: unit?.starLevel ?? null,
      selected: unit?.instanceId === selectedUnitId,
    };
  });
}

export function buildStandings(match: MatchState, inspectingId: string): StandingModel[] {
  return match.players.map((player) => ({
    playerId: player.playerId,
    displayName: player.displayName,
    health: player.health,
    gold: player.gold,
    level: player.level,
    eliminated: player.eliminated,
    isHuman: player.playerId === HUMAN_PLAYER_ID,
    inspecting: player.playerId === inspectingId,
  }));
}

export function buildArenaState(
  match: MatchState,
  inspectingId: string,
  selectedUnitId: string | null,
  playback: CombatPlayback | null,
): ArenaViewState {
  if (playback !== null) {
    const units: ArenaUnitView[] = playback.units.map((unit) => ({
      instanceId: unit.instanceId,
      championId: unit.championId,
      hex: unit.hex,
      side: unit.side,
      label: unit.name,
      healthRatio: unit.maxHealth === 0 ? 0 : unit.health / unit.maxHealth,
      selected: false,
      alive: unit.alive,
    }));
    return {
      mode: "combat",
      columns: 7,
      planningRows: 4,
      combatRows: 8,
      benchSlots: 9,
      units,
      selectedHex: null,
    };
  }

  const player = viewedPlayer(match, inspectingId);
  const units: ArenaUnitView[] = [];
  for (const unit of player.board) {
    if (unit.hex === null) {
      continue;
    }
    units.push({
      instanceId: unit.instanceId,
      championId: unit.championId,
      hex: unit.hex,
      side: "ally",
      label: championName(unit.championId),
      healthRatio: 1,
      selected: unit.instanceId === selectedUnitId,
      alive: true,
    });
  }
  if (player.playerId === HUMAN_PLAYER_ID) {
    for (const unit of player.bench) {
      if (unit.benchSlot === null) {
        continue;
      }
      units.push({
        instanceId: unit.instanceId,
        championId: unit.championId,
        hex: benchHex(unit.benchSlot),
        side: "bench",
        label: championName(unit.championId),
        healthRatio: 1,
        selected: unit.instanceId === selectedUnitId,
        alive: true,
      });
    }
  }
  const selected = selectedUnitId === null ? undefined : findOwned(player, selectedUnitId);
  return {
    mode: "planning",
    columns: 7,
    planningRows: 4,
    combatRows: 8,
    benchSlots: 9,
    units,
    selectedHex: selected?.hex ?? null,
  };
}
