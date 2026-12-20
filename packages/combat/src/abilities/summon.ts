import {
  championIdSchema,
  unitInstanceIdSchema,
  type ChampionCombatStats,
} from "@cinderwell/protocol";

import { compareHex, hexKey, neighbors } from "../movement/hex-grid.js";
import { occupancyMap } from "../simulation/setup.js";
import type { CombatContext } from "../simulation/context.js";
import type { CombatRuntimeUnit } from "../simulation/state.js";

export interface SummonUnitRequest {
  readonly source: CombatRuntimeUnit;
  readonly championId?: string | undefined;
  readonly stats?: ChampionCombatStats | undefined;
}

function emptySummonHex(
  source: CombatRuntimeUnit,
  context: CombatContext,
): { q: number; r: number } | null {
  const occupied = occupancyMap(context.units);
  const adjacent = neighbors(source.hex, context.bounds).sort(compareHex);
  for (const hex of adjacent) {
    if (!occupied.has(hexKey(hex))) {
      return hex;
    }
  }
  return null;
}

export function summonUnit(
  context: CombatContext,
  request: SummonUnitRequest,
): CombatRuntimeUnit | null {
  if (!request.source.alive) {
    return null;
  }
  const hex = emptySummonHex(request.source, context);
  if (hex === null) {
    context.events.push({
      type: "summon_failed",
      tick: context.tick,
      sourceId: request.source.instanceId,
      reason: "no_empty_adjacent_hex",
    });
    return null;
  }

  context.nextSummonSeq += 1;
  const stats = request.stats ?? {
    maxHealth: request.source.maxHealth,
    attackDamage: request.source.attackDamage,
    armor: request.source.armor,
    attackRange: request.source.attackRange,
    attackIntervalTicks: request.source.attackIntervalTicks,
    moveIntervalTicks: request.source.moveIntervalTicks,
  };
  const championId = championIdSchema.parse(
    request.championId ?? request.source.championId,
  );
  const summon: CombatRuntimeUnit = {
    instanceId: unitInstanceIdSchema.parse(`summon-${context.nextSummonSeq}`),
    championId,
    starLevel: 1,
    itemIds: [],
    playerId: request.source.playerId,
    team: request.source.team,
    hex,
    health: stats.maxHealth,
    maxHealth: stats.maxHealth,
    attackDamage: stats.attackDamage,
    armor: stats.armor,
    attackRange: stats.attackRange,
    attackIntervalTicks: stats.attackIntervalTicks,
    moveIntervalTicks: stats.moveIntervalTicks,
    maxMana: request.source.maxMana,
    mana: 0,
    manaPerAttack: request.source.manaPerAttack,
    manaPerDamageTaken: request.source.manaPerDamageTaken,
    magicResist: request.source.magicResist,
    abilityPower: request.source.abilityPower,
    manaLockTicks: request.source.manaLockTicks,
    abilityHandlerId: request.source.abilityHandlerId,
    attackDelivery: request.source.attackDelivery,
    critChancePercent: request.source.critChancePercent,
    critDamagePercent: request.source.critDamagePercent,
    windupTicks: request.source.windupTicks,
    manaLockUntilTick: 0,
    nextAttackTick: context.tick + 1,
    nextMoveTick: context.tick + 1,
    targetId: null,
    alive: true,
    shields: [],
    statuses: [],
    dots: [],
    windup: null,
    resurrectCharges: 0,
    resurrectDelayTicks: request.source.resurrectDelayTicks,
    resurrectHealthPercent: request.source.resurrectHealthPercent,
    onDeathHandlerId: null,
    onKillHandlerId: null,
    summoned: true,
  };
  context.units.push(summon);
  context.events.push({
    type: "unit_summoned",
    tick: context.tick,
    sourceId: request.source.instanceId,
    unitId: summon.instanceId,
    hex: { q: hex.q, r: hex.r },
    team: summon.team,
  });
  return summon;
}
