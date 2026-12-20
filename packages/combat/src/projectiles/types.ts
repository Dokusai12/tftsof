import type { AxialCoord, UnitInstanceId } from "@cinderwell/protocol";

import type { DamageType } from "../simulation/state.js";

export interface CombatProjectile {
  readonly id: string;
  readonly sourceId: UnitInstanceId;
  readonly targetId: UnitInstanceId;
  hex: AxialCoord;
  readonly damageType: DamageType;
  readonly rawDamage: number;
  readonly speedHexesPerTick: number;
  readonly origin: "basic_attack" | "ability";
  readonly critical: boolean;
}
