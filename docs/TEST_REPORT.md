# Test report

Executed 16 December 2026 on Node 22.24.0 and pnpm 10.33.4.

## Passed

| Command | Result |
| --- | --- |
| `pnpm install` | Passed. Workspace projects installed, including client engine/combat deps and UI React deps. |
| `pnpm typecheck` | Passed. Project-reference build plus client `tsc --noEmit`. |
| `pnpm test` | Passed. 20 files, 66 tests. Includes the local match host buy/deploy/combat playback test. |
| `pnpm content:validate` | Not re-run in this slice. |
| `pnpm dev` | Local match client served at http://127.0.0.1:5173 |

## Browser verification

A local match was started in the browser. A unit was bought, placed on hex 3,2, and Fight started combat playback from the simulated result. The result summary reported Victory, 121 ticks, and a combat hash. This is a slice playthrough, not a full-game Playwright suite.

## Unavailable as documented

| Command | Result |
| --- | --- |
| `pnpm test:e2e` | Still the documented unavailable script |
| `pnpm simulate` | Still the documented unavailable script |

## Not claimed

No full-match Playwright suite, multiplayer browser contexts, headless match batches, or FPS measurements were run.
