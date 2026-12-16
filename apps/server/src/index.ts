import { createServer } from "node:http";

import { ENGINE_PACKAGE_STATUS } from "@cinderwell/engine";
import { PROTOCOL_VERSION } from "@cinderwell/protocol";

const port = Number.parseInt(process.env.PORT ?? "8787", 10);

const server = createServer((request, response) => {
  if (request.url === "/health") {
    response.writeHead(200, { "content-type": "application/json" });
    response.end(
      JSON.stringify({
        ok: true,
        game: "Cinderwell",
        playable: false,
        protocolVersion: PROTOCOL_VERSION,
        engineStatus: ENGINE_PACKAGE_STATUS,
        note: "Wave 0 authoritative server shell. Match hosting is not implemented.",
      }),
    );
    return;
  }

  response.writeHead(404, { "content-type": "application/json" });
  response.end(JSON.stringify({ ok: false, error: "Not found" }));
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Cinderwell server shell listening on http://127.0.0.1:${port}/health`);
});
