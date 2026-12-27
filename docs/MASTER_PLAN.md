# Master plan

Cinderwell is a competitive auto-battler. The full product target is an eight-player match with legal AI, deterministic combat, original content, 3D presentation, and private multiplayer. That product is **not** delivered in Wave 0.

## Waves

| Wave | Intent | Wave 0 status |
| --- | --- | --- |
| 0 | Foundation and research: repo shape, contracts, docs, sourced mechanics | Foundation landed. Research and numerical freeze are still open. |
| 1 | Functional core and a small-content complete match as an internal milestone | Not started |
| 2 | Complete gameplay systems | Not started |
| 3 | Complete original content pack | Not started |
| 4 | Intelligent opponents | Not started |
| 5 | Visual production | Not started |
| 6 | Multiplayer and auxiliary systems | Not started |
| 7 | Release verification | Not started |

Do not start dependent implementation before the shared contracts in this wave remain the integration surface. Independent research may proceed in parallel.

## Wave 0 delivered

- pnpm monorepo with the brief's package layout
- Shared TypeScript interfaces and Zod schemas
- Schema-valid original content stub
- Root install/dev/build/test/content-validate scripts
- Required repository documents

## Explicitly out of Wave 0

Playable matches, combat loops, shop simulation, AI opponents, production 3D, multiplayer rooms, and a complete roster.
