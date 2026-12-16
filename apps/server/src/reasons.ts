export const SERVER_REASONS = {
  invalidMessage: "Message failed schema validation.",
  unknownRoom: "No private room exists for that code.",
  roomFull: "This room already has eight humans.",
  matchStarted: "This room has already started its match.",
  notInRoom: "Join or create a room before sending this message.",
  notHost: "Only the room host can start the match.",
  notReadyToStart: "Every human in the room must be ready before the match can start.",
  notOwner: "Clients may only send commands for their own player id.",
  matchNotStarted: "The match has not started.",
  duplicateCommand: "Duplicate commandId.",
  alreadyInRoom: "This connection is already seated in a room.",
  displayName: "Display name must be between 1 and 64 characters.",
} as const;
