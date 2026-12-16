import {
  commandIdSchema,
  matchIdSchema,
  playerCommandSchema,
  playerIdSchema,
  unitInstanceIdSchema,
  type AxialCoord,
  type MatchState,
  type PlayerCommand,
} from "@cinderwell/protocol";

function commandId(playerId: string, sequence: number, type: string): string {
  const raw = `ai-${playerId}-${String(sequence)}-${type}`;
  return raw.slice(0, 128);
}

function base(match: MatchState, playerId: string, sequence: number, type: string) {
  return {
    commandId: commandIdSchema.parse(commandId(playerId, sequence, type)),
    matchId: matchIdSchema.parse(match.matchId),
    playerId: playerIdSchema.parse(playerId),
    sequence,
  };
}

export function readyCommand(match: MatchState, playerId: string, sequence: number): PlayerCommand {
  return playerCommandSchema.parse({
    ...base(match, playerId, sequence, "ready"),
    type: "ready",
  });
}

export function buyUnitCommand(
  match: MatchState,
  playerId: string,
  sequence: number,
  shopSlotIndex: number,
): PlayerCommand {
  return playerCommandSchema.parse({
    ...base(match, playerId, sequence, "buy"),
    type: "buy_unit",
    shopSlotIndex,
  });
}

export function sellUnitCommand(
  match: MatchState,
  playerId: string,
  sequence: number,
  unitInstanceId: string,
): PlayerCommand {
  return playerCommandSchema.parse({
    ...base(match, playerId, sequence, "sell"),
    type: "sell_unit",
    unitInstanceId: unitInstanceIdSchema.parse(unitInstanceId),
  });
}

export function moveUnitCommand(
  match: MatchState,
  playerId: string,
  sequence: number,
  unitInstanceId: string,
  destination:
    | { readonly kind: "board"; readonly hex: AxialCoord }
    | { readonly kind: "bench"; readonly benchSlot: number },
): PlayerCommand {
  return playerCommandSchema.parse({
    ...base(match, playerId, sequence, "move"),
    type: "move_unit",
    unitInstanceId: unitInstanceIdSchema.parse(unitInstanceId),
    destination,
  });
}

export function swapUnitsCommand(
  match: MatchState,
  playerId: string,
  sequence: number,
  firstUnitInstanceId: string,
  secondUnitInstanceId: string,
): PlayerCommand {
  return playerCommandSchema.parse({
    ...base(match, playerId, sequence, "swap"),
    type: "swap_units",
    firstUnitInstanceId: unitInstanceIdSchema.parse(firstUnitInstanceId),
    secondUnitInstanceId: unitInstanceIdSchema.parse(secondUnitInstanceId),
  });
}

export function refreshShopCommand(
  match: MatchState,
  playerId: string,
  sequence: number,
): PlayerCommand {
  return playerCommandSchema.parse({
    ...base(match, playerId, sequence, "refresh"),
    type: "refresh_shop",
  });
}

export function setShopLockCommand(
  match: MatchState,
  playerId: string,
  sequence: number,
  locked: boolean,
): PlayerCommand {
  return playerCommandSchema.parse({
    ...base(match, playerId, sequence, locked ? "lock" : "unlock"),
    type: "set_shop_lock",
    locked,
  });
}

export function buyExperienceCommand(
  match: MatchState,
  playerId: string,
  sequence: number,
): PlayerCommand {
  return playerCommandSchema.parse({
    ...base(match, playerId, sequence, "xp"),
    type: "buy_experience",
  });
}
