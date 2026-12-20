/**
 * Executable content ability handlers.
 *
 * Combat's typed AbilityDefinition primitives cannot express every original
 * roster effect. When a match supplies a content handler, combat invokes that
 * function and applies the effect kinds listed below. Other kinds are rejected
 * rather than replaced with a generic strike.
 */

export const COMBAT_APPLICABLE_CONTENT_EFFECTS = [
  "damage",
  "heal",
  "shield",
  "stun",
  "summon",
  "dash",
  "knockback",
  "untargetable",
] as const;

export type CombatApplicableContentEffectKind = (typeof COMBAT_APPLICABLE_CONTENT_EFFECTS)[number];

export interface ContentAbilityUnitView {
  readonly instanceId: string;
  readonly team: "ally" | "enemy";
  readonly currentHealth: number;
  readonly maxHealth: number;
  readonly hexQ: number;
  readonly hexR: number;
  readonly attackDamage: number;
  readonly armor: number;
  readonly alive: boolean;
}

export interface ContentAbilityCastInput {
  readonly casterInstanceId: string;
  readonly starLevel: 1 | 2 | 3;
  readonly units: readonly ContentAbilityUnitView[];
}

export type ContentAbilityEffect =
  | {
      readonly kind: "damage";
      readonly targetId: string;
      readonly amount: number;
      readonly damageType: "physical" | "magic" | "true";
    }
  | {
      readonly kind: "heal";
      readonly targetId: string;
      readonly amount: number;
    }
  | {
      readonly kind: "shield";
      readonly targetId: string;
      readonly amount: number;
      readonly durationTicks: number;
    }
  | {
      readonly kind: "stun";
      readonly targetId: string;
      readonly durationTicks: number;
    }
  | {
      readonly kind: "summon";
      readonly summonId: string;
      readonly hexQ: number;
      readonly hexR: number;
      readonly count: number;
    }
  | {
      readonly kind: string;
      readonly [key: string]: unknown;
    };

export interface ContentAbilityResolution {
  readonly handlerId: string;
  readonly effects: readonly ContentAbilityEffect[];
}

export type ContentAbilityHandler = (input: ContentAbilityCastInput) => ContentAbilityResolution;

export function isCombatApplicableContentEffect(
  kind: string,
): kind is CombatApplicableContentEffectKind {
  return (COMBAT_APPLICABLE_CONTENT_EFFECTS as readonly string[]).includes(kind);
}
