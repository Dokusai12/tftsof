# Cinderwell

Cinderwell is an independently developed competitive auto-battler. This repository currently contains the **Wave 0 foundation**: package boundaries, shared TypeScript contracts, schema validation, and documentation. **The game is not playable yet.**

The GitHub repository name is `tftsof`. Shipped branding, content, and assets are original. This project does not include Riot assets, extracted reference-game data, or copied simulator code.

## Requirements

- Node.js 22.12 or newer
- pnpm 10

## Commands

```bash
pnpm install
pnpm dev
pnpm dev:server
pnpm build
pnpm test
pnpm content:validate
```

| Script | Status |
| --- | --- |
| `pnpm install` | Installs the workspace |
| `pnpm dev` | Starts the client foundation shell at http://127.0.0.1:5173 |
| `pnpm dev:server` | Starts the server health shell at http://127.0.0.1:8787/health |
| `pnpm build` | Typechecks the workspace and builds packages/apps that have a build step |
| `pnpm test` | Typechecks, then runs Vitest |
| `pnpm content:validate` | Validates the default schema stub pack |
| `pnpm test:e2e` | Unavailable until a playable match client exists |
| `pnpm simulate` | Unavailable until the match and combat engines exist |

## Layout

- `apps/client` — browser shell
- `apps/server` — authoritative server shell
- `packages/protocol` — shared match, player, command, and event contracts
- `packages/content` — content schemas, validation, and pack loader
- `packages/engine` — match contracts and seeded RNG
- `packages/combat` — combat input/result contracts
- `packages/economy`, `packages/ai`, `packages/rendering`, `packages/ui`, `packages/audio` — package boundaries
- `packages/testing`, `packages/tools` — test helpers and content validation

See `docs/ARCHITECTURE.md` and `docs/MASTER_PLAN.md`.
