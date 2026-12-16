export interface RosterChampionCatalogueEntry {
  readonly id: string;
  readonly name: string;
  readonly cost: number;
  readonly traitIds: readonly string[];
  readonly abilityHandlerId: string;
  readonly unlockable: boolean;
  readonly role: string;
  readonly silhouette: string;
  readonly abilityName: string;
  readonly abilityDescription: string;
}

export interface AbilityUnitView {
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

export interface AbilityCastInput {
  readonly casterInstanceId: string;
  readonly starLevel: 1 | 2 | 3;
  readonly units: readonly AbilityUnitView[];
}

export type AbilityEffect =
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
      readonly kind: "root";
      readonly targetId: string;
      readonly durationTicks: number;
    }
  | {
      readonly kind: "taunt";
      readonly targetId: string;
      readonly durationTicks: number;
    }
  | {
      readonly kind: "dash";
      readonly casterId: string;
      readonly destQ: number;
      readonly destR: number;
    }
  | {
      readonly kind: "knockback";
      readonly targetId: string;
      readonly hexes: number;
    }
  | {
      readonly kind: "pull";
      readonly targetId: string;
      readonly hexes: number;
    }
  | {
      readonly kind: "mark";
      readonly targetId: string;
      readonly markId: string;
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
      readonly kind: "interrupt";
      readonly targetId: string;
    }
  | {
      readonly kind: "modify_stat";
      readonly targetId: string;
      readonly stat: "attackDamage" | "armor";
      readonly delta: number;
      readonly durationTicks: number;
    }
  | {
      readonly kind: "untargetable";
      readonly targetId: string;
      readonly durationTicks: number;
    }
  | {
      readonly kind: "tether";
      readonly targetIdA: string;
      readonly targetIdB: string;
      readonly durationTicks: number;
    }
  | {
      readonly kind: "delayed_damage";
      readonly targetId: string;
      readonly amount: number;
      readonly delayTicks: number;
      readonly damageType: "physical" | "magic" | "true";
    };

export interface AbilityResolution {
  readonly handlerId: string;
  readonly effects: readonly AbilityEffect[];
}

export type AbilityHandler = (input: AbilityCastInput) => AbilityResolution;
