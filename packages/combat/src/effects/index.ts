export { heal } from "./heal.js";
export { absorbWithShields, applyShield, expireShields } from "./shield.js";
export { applyStatus, expireStatuses } from "./status.js";
export { applyDot, tickDots } from "./dot.js";
export const EFFECTS_STATUS = "heal_shield_stun_dot_immunity" as const;
