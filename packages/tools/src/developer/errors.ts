export const DEVELOPER_TOOLS_REJECTION = {
  flagUnset: "Developer tools are disabled unless the explicit developer flag is set.",
  ordinaryMultiplayer:
    "Developer tools are rejected for ordinary multiplayer clients.",
} as const;

export type DeveloperToolsRejectionReason =
  (typeof DEVELOPER_TOOLS_REJECTION)[keyof typeof DEVELOPER_TOOLS_REJECTION];

export class DeveloperToolsError extends Error {
  readonly reason: DeveloperToolsRejectionReason | string;

  constructor(reason: DeveloperToolsRejectionReason | string) {
    super(reason);
    this.name = "DeveloperToolsError";
    this.reason = reason;
  }
}
