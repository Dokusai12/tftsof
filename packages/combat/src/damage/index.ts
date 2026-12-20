export { rollCriticalStrike } from "./crit.js";
export { dealDamage, dealDamageToId } from "./deal-damage.js";
export { mitigateMagicDamage } from "./magic.js";
export { mitigatePhysicalDamage } from "./physical.js";
export { mitigateTrueDamage } from "./true-damage.js";
export const DAMAGE_STATUS = "physical_magic_true" as const;
