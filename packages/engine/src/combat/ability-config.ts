import type { ChampionDefinition } from "@cinderwell/content";
import {
  CINDERWELL_ABILITY_HANDLERS,
  castAbility,
  hasAbilityHandler,
  type AbilityCastInput,
  type AbilityUnitView,
} from "@cinderwell/content";
import {
  NONE_ABILITY_HANDLER_ID,
  isCombatApplicableContentEffect,
  type CombatInput,
  type CombatSimulationConfig,
  type ContentAbilityHandler,
} from "@cinderwell/combat";

export interface ChampionAbilityCoverage {
  readonly championId: string;
  readonly handlerId: string;
  readonly calledByCombat: boolean;
  readonly reason: string;
}

function fixture(starLevel: 1 | 2 | 3, woundedCaster: boolean): AbilityCastInput {
  const units: AbilityUnitView[] = [
    {
      instanceId: "ally-caster",
      team: "ally",
      currentHealth: woundedCaster ? 50 : 400,
      maxHealth: 700,
      hexQ: 2,
      hexR: 1,
      attackDamage: 50,
      armor: 20,
      alive: true,
    },
    {
      instanceId: "ally-weak",
      team: "ally",
      currentHealth: 80,
      maxHealth: 600,
      hexQ: 1,
      hexR: 1,
      attackDamage: 40,
      armor: 18,
      alive: true,
    },
    {
      instanceId: "ally-front",
      team: "ally",
      currentHealth: 500,
      maxHealth: 800,
      hexQ: 2,
      hexR: 2,
      attackDamage: 55,
      armor: 30,
      alive: true,
    },
    {
      instanceId: "enemy-near",
      team: "enemy",
      currentHealth: 180,
      maxHealth: 700,
      hexQ: 3,
      hexR: 1,
      attackDamage: 70,
      armor: 22,
      alive: true,
    },
    {
      instanceId: "enemy-far",
      team: "enemy",
      currentHealth: 620,
      maxHealth: 900,
      hexQ: 6,
      hexR: 3,
      attackDamage: 90,
      armor: 28,
      alive: true,
    },
    {
      instanceId: "enemy-low",
      team: "enemy",
      currentHealth: 40,
      maxHealth: 500,
      hexQ: 4,
      hexR: 2,
      attackDamage: 45,
      armor: 12,
      alive: true,
    },
  ];
  return { casterInstanceId: "ally-caster", starLevel, units };
}

const supportCache = new Map<string, boolean>();

export function contentHandlerCallableByCombat(handlerId: string): boolean {
  const cached = supportCache.get(handlerId);
  if (cached !== undefined) {
    return cached;
  }
  if (!hasAbilityHandler(handlerId)) {
    supportCache.set(handlerId, false);
    return false;
  }
  try {
    for (const star of [1, 2, 3] as const) {
      for (const wounded of [false, true]) {
        const resolution = castAbility(handlerId, fixture(star, wounded));
        for (const effect of resolution.effects) {
          if (!isCombatApplicableContentEffect(effect.kind)) {
            supportCache.set(handlerId, false);
            return false;
          }
        }
      }
    }
    supportCache.set(handlerId, true);
    return true;
  } catch {
    supportCache.set(handlerId, false);
    return false;
  }
}

export function championAbilityCoverage(
  champions: readonly ChampionDefinition[],
): readonly ChampionAbilityCoverage[] {
  return champions.map((champion) => {
    if (!hasAbilityHandler(champion.abilityHandlerId)) {
      return {
        championId: champion.id,
        handlerId: champion.abilityHandlerId,
        calledByCombat: false,
        reason: "No content handler is registered for this champion.",
      };
    }
    if (!contentHandlerCallableByCombat(champion.abilityHandlerId)) {
      return {
        championId: champion.id,
        handlerId: champion.abilityHandlerId,
        calledByCombat: false,
        reason:
          "The content handler emits an effect combat cannot apply, so combat does not call this handler.",
      };
    }
    return {
      championId: champion.id,
      handlerId: champion.abilityHandlerId,
      calledByCombat: true,
      reason: "Combat invokes this content handler when the champion casts.",
    };
  });
}

function combatUnits(input: CombatInput) {
  return [...input.attacker.units, ...input.defender.units];
}

export function buildMatchCombatConfig(
  input: CombatInput,
  champions: readonly ChampionDefinition[],
): CombatSimulationConfig | undefined {
  const byId = new Map(champions.map((champion) => [champion.id, champion]));
  const unitStats: Record<string, { abilityHandlerId?: string; maxMana?: number }> = {};
  const contentAbilityHandlers: Record<string, ContentAbilityHandler> = {};
  let assigned = false;

  for (const unit of combatUnits(input)) {
    const champion = byId.get(unit.championId);
    if (champion === undefined) {
      continue;
    }
    assigned = true;
    if (contentHandlerCallableByCombat(champion.abilityHandlerId)) {
      const handler = CINDERWELL_ABILITY_HANDLERS[champion.abilityHandlerId];
      if (handler === undefined) {
        unitStats[unit.instanceId] = { abilityHandlerId: NONE_ABILITY_HANDLER_ID, maxMana: 0 };
        continue;
      }
      unitStats[unit.instanceId] = { abilityHandlerId: champion.abilityHandlerId };
      contentAbilityHandlers[champion.abilityHandlerId] = handler;
      continue;
    }
    if (hasAbilityHandler(champion.abilityHandlerId)) {
      unitStats[unit.instanceId] = { abilityHandlerId: NONE_ABILITY_HANDLER_ID, maxMana: 0 };
    }
  }

  if (!assigned) {
    return undefined;
  }
  return { unitStats, contentAbilityHandlers };
}
