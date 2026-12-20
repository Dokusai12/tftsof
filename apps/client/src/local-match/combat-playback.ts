import type { AxialCoord, MatchState, UnitInstance } from "@cinderwell/protocol";
import type { CombatResult } from "@cinderwell/combat";

import { championMaxHealth, championName } from "./catalog.js";

export const COMBAT_COLUMNS = 7;
export const COMBAT_ROWS = 8;
export const DEPLOYMENT_ROWS = 4;

export interface PlaybackUnit {
  readonly instanceId: string;
  readonly championId: string;
  readonly name: string;
  readonly starLevel: number;
  hex: AxialCoord;
  health: number;
  maxHealth: number;
  alive: boolean;
  readonly side: "ally" | "enemy";
}

export interface CombatPlayback {
  readonly combatId: string;
  readonly kind: string;
  readonly attackerId: string;
  readonly defenderId: string;
  readonly humanIsAttacker: boolean;
  readonly result: CombatResult;
  readonly units: PlaybackUnit[];
  tick: number;
  eventIndex: number;
  audioEventIndex: number;
  finished: boolean;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value === null || typeof value !== "object") {
    return null;
  }
  return value as Record<string, unknown>;
}

function parseCombatId(combatId: string): {
  kind: string;
  attackerId: string;
  defenderId: string;
} {
  const parts = combatId.split(":");
  return {
    kind: parts[1] ?? "pvp",
    attackerId: parts[2] ?? "",
    defenderId: parts.slice(3).join(":"),
  };
}

function mirrorHex(hex: AxialCoord): AxialCoord {
  return { q: COMBAT_COLUMNS - 1 - hex.q, r: COMBAT_ROWS - 1 - hex.r };
}

function usesLocalDeployment(units: readonly { hex: AxialCoord }[]): boolean {
  return units.every(
    (unit) => unit.hex.q >= 0 && unit.hex.q < COMBAT_COLUMNS && unit.hex.r >= 0 && unit.hex.r < DEPLOYMENT_ROWS,
  );
}

function boardUnits(playerUnits: readonly UnitInstance[]): UnitInstance[] {
  return playerUnits.filter((unit) => unit.location === "board" && unit.hex !== null);
}

export function findHumanCombat(
  results: readonly { combatId: string; result: CombatResult }[],
  humanPlayerId: string,
): { combatId: string; result: CombatResult } | undefined {
  return results.find((entry) => {
    const parsed = parseCombatId(entry.combatId);
    return parsed.attackerId === humanPlayerId || parsed.defenderId === humanPlayerId;
  });
}

export function createCombatPlayback(
  snapshot: MatchState,
  combat: { combatId: string; result: CombatResult },
  humanPlayerId: string,
): CombatPlayback {
  const parsed = parseCombatId(combat.combatId);
  const attacker = snapshot.players.find((player) => player.playerId === parsed.attackerId);
  const defenderPlayer = snapshot.players.find((player) => player.playerId === parsed.defenderId);
  const attackerUnits = attacker === undefined ? [] : boardUnits(attacker.board);
  const defenderUnits: Array<{
    instanceId: string;
    championId: string;
    starLevel: number;
    hex: AxialCoord;
  }> =
    parsed.kind === "pve"
      ? [
          {
            instanceId: `pve-${snapshot.clock.roundIndex}-${parsed.attackerId.replace(/[^a-zA-Z0-9_-]/g, "")}`,
            championId: "cinderwell-cinder-mite",
            starLevel: 1,
            hex: { q: 3, r: 3 },
          },
        ]
      : defenderPlayer === undefined
        ? []
        : boardUnits(defenderPlayer.board).map((unit) => ({
            instanceId: unit.instanceId,
            championId: unit.championId,
            starLevel: unit.starLevel,
            hex: unit.hex ?? { q: 0, r: 0 },
          }));

  const local = usesLocalDeployment([
    ...attackerUnits.map((unit) => ({ hex: unit.hex ?? { q: 0, r: 0 } })),
    ...defenderUnits,
  ]);
  const humanIsAttacker = parsed.attackerId === humanPlayerId;
  const units: PlaybackUnit[] = [];

  for (const unit of attackerUnits) {
    const hex = unit.hex ?? { q: 0, r: 0 };
    const maxHealth = championMaxHealth(unit.championId, unit.starLevel);
    units.push({
      instanceId: unit.instanceId,
      championId: unit.championId,
      name: championName(unit.championId),
      starLevel: unit.starLevel,
      hex: { q: hex.q, r: hex.r },
      health: maxHealth,
      maxHealth,
      alive: true,
      side: humanIsAttacker ? "ally" : "enemy",
    });
  }
  for (const unit of defenderUnits) {
    const hex = local ? mirrorHex(unit.hex) : unit.hex;
    const maxHealth = championMaxHealth(unit.championId, unit.starLevel);
    units.push({
      instanceId: unit.instanceId,
      championId: unit.championId,
      name: championName(unit.championId),
      starLevel: unit.starLevel,
      hex,
      health: maxHealth,
      maxHealth,
      alive: true,
      side: humanIsAttacker ? "enemy" : "ally",
    });
  }

  return {
    combatId: combat.combatId,
    kind: parsed.kind,
    attackerId: parsed.attackerId,
    defenderId: parsed.defenderId,
    humanIsAttacker,
    result: combat.result,
    units,
    tick: 0,
    eventIndex: 0,
    audioEventIndex: 0,
    finished: false,
  };
}

function unitById(playback: CombatPlayback, instanceId: string): PlaybackUnit | undefined {
  return playback.units.find((unit) => unit.instanceId === instanceId);
}

export function advancePlayback(playback: CombatPlayback, targetTick: number): void {
  const events = playback.result.events;
  while (playback.eventIndex < events.length) {
    const event = asRecord(events[playback.eventIndex]);
    if (event === null) {
      playback.eventIndex += 1;
      continue;
    }
    const tick = typeof event.tick === "number" ? event.tick : 0;
    if (tick > targetTick) {
      break;
    }
    playback.eventIndex += 1;
    const type = typeof event.type === "string" ? event.type : "";
    if ((type === "unit_moved" || type === "unit_relocated") && typeof event.unitId === "string") {
      const unit = unitById(playback, event.unitId);
      const to = asRecord(event.to);
      if (unit !== undefined && to !== null && typeof to.q === "number" && typeof to.r === "number") {
        unit.hex = { q: to.q, r: to.r };
      }
    }
    if (type === "damage_applied" && typeof event.targetId === "string" && typeof event.remainingHealth === "number") {
      const unit = unitById(playback, event.targetId);
      if (unit !== undefined) {
        unit.health = event.remainingHealth;
      }
    }
    if (type === "unit_died" && typeof event.unitId === "string") {
      const unit = unitById(playback, event.unitId);
      if (unit !== undefined) {
        unit.alive = false;
        unit.health = 0;
      }
    }
    if (type === "combat_ended") {
      playback.finished = true;
    }
  }
  playback.tick = targetTick;
  if (playback.tick >= playback.result.durationTicks) {
    playback.finished = true;
    playback.tick = playback.result.durationTicks;
  }
}

export function finishPlayback(playback: CombatPlayback): void {
  advancePlayback(playback, playback.result.durationTicks);
  playback.finished = true;
}

export function summarizePlayback(playback: CombatPlayback, humanPlayerId: string): string {
  const winner = playback.result.winner;
  let outcome = "Draw";
  if (winner === "draw") {
    outcome = "Draw";
  } else if (
    (winner === "attacker" && playback.attackerId === humanPlayerId) ||
    (winner === "defender" && playback.defenderId === humanPlayerId)
  ) {
    outcome = "Victory";
  } else {
    outcome = "Defeat";
  }
  return `${outcome} · simulated ${playback.result.durationTicks} ticks · hash ${playback.result.finalStateHash.slice(0, 10)}`;
}
