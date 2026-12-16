import { HIDDEN_OPPONENT_FIELDS, playerMatchViewSchema } from "@cinderwell/protocol";
import { describe, expect, it } from "vitest";

import { viewContainsHiddenOpponentInfo } from "../src/view.js";
import { advanceHumansToPlanning, createTestRooms, seatGuest, seatHost, startReadyMatch } from "./helpers.js";

describe("hidden opponent information", () => {
  it("sends each client a filtered view without opponent shop or bench", () => {
    const rooms = createTestRooms();
    const host = seatHost(rooms, "Ash");
    const guest = seatGuest(rooms, host.created.lobby.roomCode, "Kiln");
    startReadyMatch(rooms, host.session.sessionId, [guest.session.sessionId]);
    advanceHumansToPlanning(rooms, [
      { sessionId: host.session.sessionId, playerId: host.created.playerId },
      { sessionId: guest.session.sessionId, playerId: guest.joined.playerId },
    ]);

    const hostBefore = rooms.getView(host.session.sessionId);
    const offer = hostBefore.self.shop.offers.find(
      (entry) => !entry.sold && entry.championId !== null && entry.cost !== null && entry.cost <= hostBefore.self.gold,
    );
    expect(offer).toBeDefined();
    const bought = rooms.handleCommand(host.session.sessionId, {
      commandId: "host-buy-hidden",
      matchId: hostBefore.matchId,
      playerId: host.created.playerId,
      sequence: 1,
      type: "buy_unit",
      shopSlotIndex: offer?.slotIndex ?? 0,
    });
    expect(bought.accepted).toBe(true);

    const hostView = playerMatchViewSchema.parse(rooms.getView(host.session.sessionId));
    const guestView = playerMatchViewSchema.parse(rooms.getView(guest.session.sessionId));
    const authoritative = rooms.inspectEngineState(host.created.lobby.roomCode);
    const hostAuthoritative = authoritative?.players.find((player) => player.playerId === host.created.playerId);

    expect(hostView.self.shop.offers.some((entry) => entry.championId !== null)).toBe(true);
    expect(hostView.self.bench.length).toBe(1);
    expect(hostAuthoritative?.bench.length).toBe(1);
    expect(hostAuthoritative?.shop.offers.length).toBeGreaterThan(0);

    const guestSeesHost = guestView.opponents.find((player) => player.playerId === host.created.playerId);
    expect(guestSeesHost).toBeDefined();
    expect(guestSeesHost?.board).toEqual([]);
    for (const field of HIDDEN_OPPONENT_FIELDS) {
      expect(guestSeesHost !== undefined && field in guestSeesHost).toBe(false);
    }
    expect(JSON.stringify(guestView)).not.toContain(hostView.self.bench[0]?.instanceId ?? "missing-unit");
    expect(JSON.stringify(guestView.opponents)).not.toContain("\"shop\"");
    expect(JSON.stringify(guestView.opponents)).not.toContain("\"bench\"");
    expect(viewContainsHiddenOpponentInfo(guestView)).toBe(false);
    expect(viewContainsHiddenOpponentInfo(hostView)).toBe(false);

    const hostSeesGuest = hostView.opponents.find((player) => player.playerId === guest.joined.playerId);
    expect(hostSeesGuest).toBeDefined();
    for (const field of HIDDEN_OPPONENT_FIELDS) {
      expect(hostSeesGuest !== undefined && field in hostSeesGuest).toBe(false);
    }
  });

  it("reveals an opponent board unit after it is deployed, while keeping the bench hidden", () => {
    const rooms = createTestRooms();
    const host = seatHost(rooms, "Ash");
    const guest = seatGuest(rooms, host.created.lobby.roomCode, "Kiln");
    startReadyMatch(rooms, host.session.sessionId, [guest.session.sessionId]);
    advanceHumansToPlanning(rooms, [
      { sessionId: host.session.sessionId, playerId: host.created.playerId },
      { sessionId: guest.session.sessionId, playerId: guest.joined.playerId },
    ]);

    const hostView = rooms.getView(host.session.sessionId);
    const offer = hostView.self.shop.offers.find(
      (entry) => !entry.sold && entry.championId !== null && entry.cost !== null && entry.cost <= hostView.self.gold,
    );
    rooms.handleCommand(host.session.sessionId, {
      commandId: "host-buy-deploy",
      matchId: hostView.matchId,
      playerId: host.created.playerId,
      sequence: 1,
      type: "buy_unit",
      shopSlotIndex: offer?.slotIndex ?? 0,
    });
    const unit = rooms.getView(host.session.sessionId).self.bench[0];
    expect(unit).toBeDefined();
    const moved = rooms.handleCommand(host.session.sessionId, {
      commandId: "host-deploy",
      matchId: hostView.matchId,
      playerId: host.created.playerId,
      sequence: 2,
      type: "move_unit",
      unitInstanceId: unit?.instanceId,
      destination: { kind: "board", hex: { q: 3, r: 2 } },
    });
    expect(moved.accepted).toBe(true);

    const guestView = rooms.getView(guest.session.sessionId);
    const hostPublic = guestView.opponents.find((player) => player.playerId === host.created.playerId);
    expect(hostPublic?.board).toHaveLength(1);
    expect(hostPublic?.board[0]?.hex).toEqual({ q: 3, r: 2 });
    expect(hostPublic !== undefined && "bench" in hostPublic).toBe(false);
    expect(rooms.getView(host.session.sessionId).self.board).toHaveLength(1);
  });
});
