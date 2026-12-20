# Known issues

- The Wave 1 local client can start a match, shop, deploy, and play back simulated combat. It is not the finished game.
- The arena now uses original stylized kiln-well presentation, readable hex tiles, lighting, a bench rail, and champion silhouette proxies. These are labelled unfinished and are not production art. Unique finished sculpts, combat VFX, and animation sets remain outstanding.
- Seven opponents use simple legal command play for this slice only. They are not the finished strategic AI.
- The engine auto-resolves combat when planning ends. The client snapshots boards, then plays back stored `CombatResult` events. There is no pause-at-combat engine API yet.
- Numerical rules remain unfrozen. Starting gold in this slice is the labelled assumption of 4.
- `pnpm test:e2e` and `pnpm simulate` still exit with an explanation because those full-game systems do not exist yet.
- Library packages currently export TypeScript source for workspace development. A later packaging pass can switch published exports to `dist`.
- Multiplayer transport is undecided beyond the brief's WebSockets-or-Colyseus constraint.
- TypeScript 7.0.2 is the current npm latest, but this repo pins TypeScript 6.0.3 because typescript-eslint does not yet support TypeScript 7. See `docs/DECISION_LOG.md`.
- Research sources in `docs/SOURCE_REGISTRY.md` are unverified.
