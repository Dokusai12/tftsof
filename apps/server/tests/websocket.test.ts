import { WebSocket } from "ws";
import { afterEach, describe, expect, it } from "vitest";

import { startCinderwellServer, type StartedServer } from "../src/server.js";

let started: StartedServer | undefined;

afterEach(async () => {
  if (started !== undefined) {
    await started.close();
    started = undefined;
  }
});

function openClient(port: number): Promise<WebSocket> {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(`ws://127.0.0.1:${port}/ws`);
    socket.once("open", () => resolve(socket));
    socket.once("error", reject);
  });
}

function nextMessage(socket: WebSocket): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    socket.once("message", (data) => {
      resolve(JSON.parse(data.toString()) as Record<string, unknown>);
    });
    socket.once("error", reject);
  });
}

describe("websocket private rooms", () => {
  it("creates and joins a room over the local websocket host", async () => {
    started = await startCinderwellServer({ port: 0, host: "127.0.0.1" });
    const host = await openClient(started.port);
    host.send(JSON.stringify({ type: "create_room", requestId: "c1", displayName: "Ash" }));
    const created = await nextMessage(host);
    expect(created.type).toBe("room_created");
    const lobby = created.lobby as { roomCode: string };

    const guest = await openClient(started.port);
    const hostUpdate = nextMessage(host);
    guest.send(
      JSON.stringify({
        type: "join_room",
        requestId: "j1",
        roomCode: lobby.roomCode,
        displayName: "Kiln",
      }),
    );
    const joined = await nextMessage(guest);
    expect(joined.type).toBe("room_joined");
    const update = await hostUpdate;
    expect(update.type).toBe("lobby_updated");

    host.close();
    guest.close();
  });
});
