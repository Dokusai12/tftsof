import {
  clientRoomMessageSchema,
  playerMatchViewSchema,
  publicPlayerStateSchema,
  roomCodeSchema,
  serverRoomMessageSchema,
} from "@cinderwell/protocol";
import { describe, expect, it } from "vitest";

describe("room protocol schemas", () => {
  it("accepts a create_room message and rejects a short room code", () => {
    expect(
      clientRoomMessageSchema.parse({
        type: "create_room",
        requestId: "r1",
        displayName: "Ash",
      }).type,
    ).toBe("create_room");
    expect(roomCodeSchema.safeParse("AB").success).toBe(false);
    expect(roomCodeSchema.safeParse("ABC12O").success).toBe(false);
  });

  it("rejects an opponent public state that still carries a shop", () => {
    const leaked = publicPlayerStateSchema.safeParse({
      playerId: "p2",
      displayName: "Kiln",
      controller: "human",
      health: 100,
      gold: 4,
      experience: 0,
      level: 1,
      board: [],
      traits: [],
      augments: [],
      streak: { kind: "none", length: 0 },
      combatHistory: [],
      placement: null,
      eliminated: false,
      ready: false,
      shop: { locked: false, freeRerolls: 0, offers: [] },
    });
    expect(leaked.success).toBe(false);
  });

  it("rejects a match view that omits the viewer seat", () => {
    expect(playerMatchViewSchema.safeParse({ matchId: "m1" }).success).toBe(false);
    expect(serverRoomMessageSchema.safeParse({ type: "pong" }).success).toBe(false);
  });
});
