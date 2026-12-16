import { startCinderwellServer } from "./server.js";

const started = await startCinderwellServer();
console.log(
  `Cinderwell private-room server listening on http://${started.host}:${started.port}/health and ws://${started.host}:${started.port}/ws`,
);
