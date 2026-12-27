# Test report

Executed 16 December 2026 on Node 22.24.0 and pnpm 10.33.4.

## Passed

| Command | Result |
| --- | --- |
| `pnpm install` | Passed. 14 workspace projects installed. |
| `pnpm typecheck` | Passed. Project-reference build plus client `tsc --noEmit`. |
| `pnpm test` | Passed. 3 files, 6 tests. Includes workspace typecheck and invalid content-stub rejection. |
| `pnpm content:validate` | Passed. Default stub pack is schema-valid and labelled stub. |
| `pnpm build` | Passed. Package `tsc -b`, client Vite production build, server `tsc -b`. |
| `pnpm dev` | Client foundation shell served at http://127.0.0.1:5173 |
| `pnpm dev:server` | `/health` returned `ok: true`, `playable: false` |

## Unavailable as documented

| Command | Result |
| --- | --- |
| `pnpm test:e2e` | Exits 1 with the Wave 0 explanation |
| `pnpm simulate` | Exits 1 with the Wave 0 explanation |

## Not claimed

No Playwright match playthrough, multiplayer browser contexts, headless match batches, or FPS measurements were run.
