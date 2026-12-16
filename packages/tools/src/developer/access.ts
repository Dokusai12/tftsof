import { DEVELOPER_TOOLS_REJECTION, DeveloperToolsError } from "./errors.js";

export const DEVELOPER_TOOLS_FLAG_NAME = "CINDERWELL_DEVELOPER_TOOLS" as const;

export const DEVELOPER_AUDIENCES = [
  "local_developer",
  "multiplayer_host",
  "ordinary_multiplayer_client",
] as const;

export type DeveloperAudience = (typeof DEVELOPER_AUDIENCES)[number];

export interface DeveloperToolsAccess {
  /**
   * Must be an explicit enable value. Missing, false, empty, and other values
   * leave developer tools disabled.
   */
  readonly developerFlag: unknown;
  readonly audience: DeveloperAudience;
}

export interface DeveloperToolsAccessResult {
  readonly allowed: boolean;
  readonly reason: string | null;
}

const ENABLED_FLAG_VALUES = new Set(["1", "true"]);

export function isExplicitDeveloperFlag(value: unknown): boolean {
  if (value === true) {
    return true;
  }
  if (typeof value !== "string") {
    return false;
  }
  return ENABLED_FLAG_VALUES.has(value.trim().toLowerCase());
}

export function readDeveloperToolsFlag(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  return isExplicitDeveloperFlag(env[DEVELOPER_TOOLS_FLAG_NAME]);
}

export function evaluateDeveloperToolsAccess(
  access: DeveloperToolsAccess,
): DeveloperToolsAccessResult {
  if (access.audience === "ordinary_multiplayer_client") {
    return {
      allowed: false,
      reason: DEVELOPER_TOOLS_REJECTION.ordinaryMultiplayer,
    };
  }
  if (!isExplicitDeveloperFlag(access.developerFlag)) {
    return {
      allowed: false,
      reason: DEVELOPER_TOOLS_REJECTION.flagUnset,
    };
  }
  return { allowed: true, reason: null };
}

export function assertDeveloperToolsAllowed(access: DeveloperToolsAccess): void {
  const result = evaluateDeveloperToolsAccess(access);
  if (!result.allowed) {
    throw new DeveloperToolsError(result.reason ?? DEVELOPER_TOOLS_REJECTION.flagUnset);
  }
}
