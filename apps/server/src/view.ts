import {
  createPlayerMatchView,
  type GameEvent,
  type MatchState,
  type PlayerId,
  type PlayerMatchView,
} from "@cinderwell/protocol";

export function viewForPlayer(match: MatchState, viewerPlayerId: PlayerId): PlayerMatchView {
  return createPlayerMatchView(match, viewerPlayerId);
}

export function eventsForPlayer(events: readonly GameEvent[], viewerPlayerId: PlayerId): GameEvent[] {
  return events.filter((event) => {
    if (event.owner.kind === "match") {
      return true;
    }
    if (event.owner.kind === "player" || event.owner.kind === "unit") {
      return event.owner.playerId === viewerPlayerId || event.type !== "command_rejected";
    }
    return true;
  });
}

export function viewContainsHiddenOpponentInfo(view: PlayerMatchView): boolean {
  for (const opponent of view.opponents) {
    if ("shop" in opponent || "bench" in opponent || "itemBench" in opponent) {
      return true;
    }
    if (opponent.board.some((unit) => unit.location !== "board")) {
      return true;
    }
  }
  return false;
}
