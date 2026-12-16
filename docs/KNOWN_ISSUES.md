# Known issues

- The game is not playable. Foundation shells must not be mistaken for a match client.
- Numerical rules are unfrozen. The stub ruleset leaves dimensional and odds fields empty or null.
- `pnpm test:e2e` and `pnpm simulate` exit with an explanation because those systems do not exist yet.
- Library packages currently export TypeScript source for workspace development. A later packaging pass can switch published exports to `dist`.
- Multiplayer transport is undecided beyond the brief's WebSockets-or-Colyseus constraint. Wave 0 does not add a socket server.
- TypeScript 7.0.2 is the current npm latest, but this repo pins TypeScript 6.0.3 because typescript-eslint does not yet support TypeScript 7. See `docs/DECISION_LOG.md`.
- Research sources in `docs/SOURCE_REGISTRY.md` are unverified.
