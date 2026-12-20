import type { AxialCoord } from "@cinderwell/protocol";

import {
  hexKey,
  isInBounds,
  isLocalDeploymentHex,
  mirrorLocalHex,
  type CombatBoardBounds,
} from "../movement/hex-grid.js";
import {
  BOARD_COLUMNS,
  COMBAT_BOARD_ROWS,
  DEPLOYMENT_ROWS_PER_PLAYER,
} from "./constants.js";
import type { CombatInput, CombatUnitSnapshot } from "./contracts.js";
import {
  resolveAbilityStats,
  resolveCombatStats,
  type CombatSimulationConfig,
} from "./profiles.js";
import type { CombatRuntimeUnit, CombatTeam } from "./state.js";

export class CombatSetupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CombatSetupError";
  }
}

export function combatBounds(): CombatBoardBounds {
  return {
    columns: BOARD_COLUMNS.value,
    rows: COMBAT_BOARD_ROWS.value,
  };
}

function allSnapshots(input: CombatInput): CombatUnitSnapshot[] {
  return [...input.attacker.units, ...input.defender.units];
}

function usesLocalDeploymentCoords(input: CombatInput): boolean {
  const units = allSnapshots(input);
  if (units.length === 0) {
    return false;
  }
  return units.every((unit) =>
    isLocalDeploymentHex(
      unit.hex,
      BOARD_COLUMNS.value,
      DEPLOYMENT_ROWS_PER_PLAYER.value,
    ),
  );
}

function placeHex(
  hex: AxialCoord,
  team: CombatTeam,
  local: boolean,
  bounds: CombatBoardBounds,
): AxialCoord {
  if (local && team === "defender") {
    return mirrorLocalHex(hex, bounds);
  }
  return { q: hex.q, r: hex.r };
}

function spawnUnit(
  snapshot: CombatUnitSnapshot,
  playerId: CombatInput["attacker"]["playerId"],
  team: CombatTeam,
  hex: AxialCoord,
  config: CombatSimulationConfig | undefined,
): CombatRuntimeUnit {
  const stats = resolveCombatStats(snapshot, config);
  const ability = resolveAbilityStats(snapshot, config);
  const unit: CombatRuntimeUnit = {
    instanceId: snapshot.instanceId,
    championId: snapshot.championId,
    starLevel: snapshot.starLevel,
    itemIds: [...snapshot.itemIds],
    playerId,
    team,
    hex,
    health: stats.maxHealth,
    maxHealth: stats.maxHealth,
    attackDamage: stats.attackDamage,
    armor: stats.armor,
    attackRange: stats.attackRange,
    attackIntervalTicks: stats.attackIntervalTicks,
    moveIntervalTicks: stats.moveIntervalTicks,
    maxMana: ability.maxMana,
    mana: ability.startingMana,
    manaPerAttack: ability.manaPerAttack,
    manaPerDamageTaken: ability.manaPerDamageTaken,
    magicResist: ability.magicResist,
    abilityPower: ability.abilityPower,
    manaLockTicks: ability.manaLockTicks,
    abilityHandlerId: ability.abilityHandlerId,
    attackDelivery: ability.attackDelivery,
    critChancePercent: ability.critChancePercent,
    critDamagePercent: ability.critDamagePercent,
    windupTicks: ability.windupTicks,
    manaLockUntilTick: 0,
    nextAttackTick: 1,
    nextMoveTick: 1,
    targetId: null,
    alive: true,
    shields: [],
    statuses: [],
    dots: [],
    windup: null,
    resurrectCharges: ability.resurrectCharges,
    resurrectDelayTicks: ability.resurrectDelayTicks,
    resurrectHealthPercent: ability.resurrectHealthPercent,
    onDeathHandlerId: ability.onDeathHandlerId,
    onKillHandlerId: ability.onKillHandlerId,
    summoned: false,
  };

  if (ability.startingShield > 0) {
    unit.shields.push({
      amount: ability.startingShield,
      sourceId: unit.instanceId,
      appliedTick: 0,
      sequence: 0,
      expiresAtTick: null,
    });
  }
  if (ability.startingStunTicks > 0) {
    unit.statuses.push({
      kind: "stun",
      sourceId: unit.instanceId,
      appliedTick: 0,
      untilTick: 1 + ability.startingStunTicks,
    });
  }
  for (const immunity of ability.startingImmunities) {
    unit.statuses.push({
      kind: immunity,
      sourceId: unit.instanceId,
      appliedTick: 0,
      untilTick: 1_000_000,
    });
  }

  return unit;
}

export function spawnCombatUnits(
  input: CombatInput,
  config: CombatSimulationConfig | undefined,
): CombatRuntimeUnit[] {
  const bounds = combatBounds();
  const local = usesLocalDeploymentCoords(input);
  const units: CombatRuntimeUnit[] = [];
  const seenIds = new Set<string>();
  const occupied = new Map<string, string>();

  const sides: Array<{
    team: CombatTeam;
    playerId: CombatInput["attacker"]["playerId"];
    snapshots: readonly CombatUnitSnapshot[];
  }> = [
    {
      team: "attacker",
      playerId: input.attacker.playerId,
      snapshots: input.attacker.units,
    },
    {
      team: "defender",
      playerId: input.defender.playerId,
      snapshots: input.defender.units,
    },
  ];

  for (const side of sides) {
    for (const snapshot of side.snapshots) {
      if (seenIds.has(snapshot.instanceId)) {
        throw new CombatSetupError(
          `Duplicate unit instanceId ${snapshot.instanceId}.`,
        );
      }
      seenIds.add(snapshot.instanceId);

      if (local) {
        if (
          !isLocalDeploymentHex(
            snapshot.hex,
            BOARD_COLUMNS.value,
            DEPLOYMENT_ROWS_PER_PLAYER.value,
          )
        ) {
          throw new CombatSetupError(
            `Unit ${snapshot.instanceId} is outside local deployment bounds.`,
          );
        }
      } else if (!isInBounds(snapshot.hex, bounds)) {
        throw new CombatSetupError(
          `Unit ${snapshot.instanceId} is outside the combat arena.`,
        );
      }

      const hex = placeHex(snapshot.hex, side.team, local, bounds);
      if (!isInBounds(hex, bounds)) {
        throw new CombatSetupError(
          `Unit ${snapshot.instanceId} resolved to an out-of-bounds hex.`,
        );
      }

      const key = hexKey(hex);
      const occupant = occupied.get(key);
      if (occupant !== undefined) {
        throw new CombatSetupError(
          `Hex ${key} is occupied by both ${occupant} and ${snapshot.instanceId}.`,
        );
      }
      occupied.set(key, snapshot.instanceId);
      units.push(spawnUnit(snapshot, side.playerId, side.team, hex, config));
    }
  }

  units.sort((left, right) => {
    if (left.instanceId < right.instanceId) {
      return -1;
    }
    if (left.instanceId > right.instanceId) {
      return 1;
    }
    return 0;
  });

  return units;
}

export function occupancyMap(
  units: readonly CombatRuntimeUnit[],
): Map<string, CombatRuntimeUnit> {
  const occupied = new Map<string, CombatRuntimeUnit>();
  for (const unit of units) {
    if (!unit.alive) {
      continue;
    }
    occupied.set(hexKey(unit.hex), unit);
  }
  return occupied;
}
