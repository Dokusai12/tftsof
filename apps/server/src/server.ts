import { createServer, type IncomingMessage, type ServerResponse } from "node:http";

import { ENGINE_PACKAGE_STATUS } from "@cinderwell/engine";
import { PROTOCOL_VERSION } from "@cinderwell/protocol";
import { WebSocketServer, type WebSocket } from "ws";

import { handleClientMessage } from "./protocol-handler.js";
import { RoomService } from "./room-service.js";

export interface StartServerOptions {
  readonly port?: number;
  readonly host?: string;
  readonly rooms?: RoomService;
}

export interface StartedServer {
  readonly port: number;
  readonly host: string;
  readonly rooms: RoomService;
  close(): Promise<void>;
}

function writeJson(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, { "content-type": "application/json" });
  response.end(JSON.stringify(body));
}

export function createHealthPayload(): Record<string, unknown> {
  return {
    ok: true,
    game: "Cinderwell",
    playable: false,
    protocolVersion: PROTOCOL_VERSION,
    engineStatus: ENGINE_PACKAGE_STATUS,
    multiplayer: {
      transport: "websocket",
      privateRooms: true,
      humans: "1-8",
      aiFillEmptySeats: true,
    },
    note: "Authoritative private-room host. The browser client is not wired to this server yet.",
  };
}

export async function startCinderwellServer(options: StartServerOptions = {}): Promise<StartedServer> {
  const host = options.host ?? "127.0.0.1";
  const requestedPort = options.port ?? Number.parseInt(process.env.PORT ?? "8787", 10);
  const rooms = options.rooms ?? new RoomService();
  const sockets = new Map<string, WebSocket>();

  const httpServer = createServer((request: IncomingMessage, response: ServerResponse) => {
    if (request.url === "/health") {
      writeJson(response, 200, createHealthPayload());
      return;
    }
    writeJson(response, 404, { ok: false, error: "Not found" });
  });

  const websocketServer = new WebSocketServer({ server: httpServer, path: "/ws" });

  websocketServer.on("connection", (socket) => {
    const session = rooms.createSession();
    sockets.set(session.sessionId, socket);

    socket.on("message", (data) => {
      let raw: unknown;
      try {
        raw = JSON.parse(typeof data === "string" ? data : data.toString("utf8")) as unknown;
      } catch {
        socket.send(
          JSON.stringify({
            type: "error",
            requestId: null,
            code: "invalid_message",
            message: "Messages must be JSON.",
          }),
        );
        return;
      }

      const result = handleClientMessage(rooms, session.sessionId, raw);
      for (const reply of result.replies) {
        socket.send(JSON.stringify(reply));
      }
      for (const broadcast of result.broadcasts) {
        const target = sockets.get(broadcast.sessionId);
        if (target !== undefined && target.readyState === target.OPEN) {
          target.send(JSON.stringify(broadcast.message));
        }
      }
    });

    socket.on("close", () => {
      sockets.delete(session.sessionId);
      rooms.dropSession(session.sessionId);
    });
  });

  await new Promise<void>((resolve, reject) => {
    httpServer.once("error", reject);
    httpServer.listen(requestedPort, host, () => resolve());
  });

  const address = httpServer.address();
  const port = typeof address === "object" && address !== null ? address.port : requestedPort;

  return {
    port,
    host,
    rooms,
    async close() {
      for (const socket of sockets.values()) {
        socket.close();
      }
      await new Promise<void>((resolve, reject) => {
        websocketServer.close((error) => {
          if (error) {
            reject(error);
            return;
          }
          httpServer.close((httpError) => {
            if (httpError) {
              reject(httpError);
              return;
            }
            resolve();
          });
        });
      });
    },
  };
}
