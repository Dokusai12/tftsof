import { MATCH_ASSUMPTIONS } from "@cinderwell/engine";
import { describe, expect, it } from "vitest";

import { SERVER_REASONS } from "../src/reasons.js";
import {
  advanceHumansToPlanning,
  createTestRooms,
  engineReady,
  seatGuest,
  seatHost,
  startReadyMatch,
} from "./helpers.js";

function startedPair() {
  const rooms = createTestRooms();
  const host = seatHost(rooms, "Ash");
  const guest = seatGuest(rooms, host.created.lobby.roomCode, "Kiln");
  startReadyMatch(rooms, host.session.sessionId, [guest.session.sessionId]);
  return { rooms, host, guest };
}

describe("authoritative command validation", () => {
  it("rejects a command issued for another player's seat", () => {
    const { rooms, host, guest } = startedPair();
    const view = rooms.getView(host.session.sessionId);
    const result = rooms.handleCommand(host.session.sessionId, {
      commandId: "forged-ready",
      matchId: view.matchId,
      playerId: guest.joined.playerId,
      sequence: 0,
      type: "ready",
    });
    expect(result.accepted).toBe(false);
    expect(result.ack.reason).toBe(SERVER_REASONS.notOwner);
    expect(rooms.getView(guest.session.sessionId).self.ready).toBe(false);
  });

  it("rejects shop commands in lobby and resource-illegal buys during planning", () => {
    const { rooms, host, guest } = startedPair();
    const lobbyView = rooms.getView(host.session.sessionId);
    const buyInLobby = rooms.handleCommand(host.session.sessionId, {
      commandId: "buy-lobby",
      matchId: lobbyView.matchId,
      playerId: host.created.playerId,
      sequence: 0,
      type: "buy_unit",
      shopSlotIndex: 0,
    });
    expect(buyInLobby.accepted).toBe(false);
    expect(buyInLobby.ack.reason).toMatch(/phase/i);
    expect(rooms.getView(host.session.sessionId).self.gold).toBe(MATCH_ASSUMPTIONS.startingGold);

    advanceHumansToPlanning(rooms, [
      { sessionId: host.session.sessionId, playerId: host.created.playerId },
      { sessionId: guest.session.sessionId, playerId: guest.joined.playerId },
    ]);

    const planning = rooms.getView(host.session.sessionId);
    const expensive = planning.self.shop.offers.find(
      (offer) => offer.cost !== null && offer.cost > planning.self.gold,
    );
    if (expensive !== undefined) {
      const broke = rooms.handleCommand(host.session.sessionId, {
        commandId: "buy-broke",
        matchId: planning.matchId,
        playerId: host.created.playerId,
        sequence: 1,
        type: "buy_unit",
        shopSlotIndex: expensive.slotIndex,
      });
      expect(broke.accepted).toBe(false);
      expect(broke.ack.reason).toMatch(/gold/i);
    }

    const emptySlot = rooms.handleCommand(host.session.sessionId, {
      commandId: "buy-missing-slot",
      matchId: planning.matchId,
      playerId: host.created.playerId,
      sequence: 1,
      type: "buy_unit",
      shopSlotIndex: 99,
    });
    expect(emptySlot.accepted).toBe(false);
    expect(rooms.inspectEngineState(host.created.lobby.roomCode)?.players[0]?.gold).toBe(
      MATCH_ASSUMPTIONS.startingGold,
    );
  });

  it("rejects duplicate command ids without applying the command twice", () => {
    const { rooms, host, guest } = startedPair();
    const first = engineReady(rooms, host.session.sessionId, host.created.playerId, 0, "dup-ready");
    expect(first.accepted).toBe(true);
    const goldAfter = rooms.getView(host.session.sessionId).self.gold;
    const duplicate = engineReady(rooms, host.session.sessionId, host.created.playerId, 0, "dup-ready");
    expect(duplicate.accepted).toBe(false);
    expect(duplicate.ack.reason).toMatch(/Duplicate/i);
    expect(rooms.getView(host.session.sessionId).self.gold).toBe(goldAfter);
    expect(rooms.getView(guest.session.sessionId).self.ready).toBe(false);
  });

  it("rejects moving a unit the player does not own", () => {
    const { rooms, host, guest } = startedPair();
    advanceHumansToPlanning(rooms, [
      { sessionId: host.session.sessionId, playerId: host.created.playerId },
      { sessionId: guest.session.sessionId, playerId: guest.joined.playerId },
    ]);

    const guestView = rooms.getView(guest.session.sessionId);
    const offer = guestView.self.shop.offers.find(
      (entry) => !entry.sold && entry.championId !== null && entry.cost !== null && entry.cost <= guestView.self.gold,
    );
    expect(offer).toBeDefined();
    const bought = rooms.handleCommand(guest.session.sessionId, {
      commandId: "guest-buy",
      matchId: guestView.matchId,
      playerId: guest.joined.playerId,
      sequence: 1,
      type: "buy_unit",
      shopSlotIndex: offer?.slotIndex ?? 0,
    });
    expect(bought.accepted).toBe(true);
    const unitId = rooms.getView(guest.session.sessionId).self.bench[0]?.instanceId;
    expect(unitId).toBeDefined();

    const hostView = rooms.getView(host.session.sessionId);
    const stolen = rooms.handleCommand(host.session.sessionId, {
      commandId: "steal-move",
      matchId: hostView.matchId,
      playerId: host.created.playerId,
      sequence: 1,
      type: "move_unit",
      unitInstanceId: unitId,
      destination: { kind: "board", hex: { q: 0, r: 0 } },
    });
    expect(stolen.accepted).toBe(false);
    expect(stolen.ack.reason).toMatch(/not owned/i);
    expect(rooms.getView(guest.session.sessionId).self.bench).toHaveLength(1);
  });
});
