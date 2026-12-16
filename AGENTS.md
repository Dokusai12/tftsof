# AGENTS.md

Cinderwell Wave 0 foundation. Later waves implement gameplay against these contracts.

## Product rules

- Original game. Do not add Riot assets, shipped reference-game names, extracted data, or copied simulator code.
- Do not invent unfrozen numerical rules. `docs/MECHANICS.md` is authoritative: numbers stay unsourced until research lands.
- A feature is complete only when it works, integrates, and is tested. Do not present stubs as finished systems.
- Simulation packages must run without a browser and must not call `Math.random`.

## Ownership

| Area | Owner package | May depend on |
| --- | --- | --- |
| Wire and match contracts | `packages/protocol` | `zod` only |
| Content definitions and pack validation | `packages/content` | `protocol` |
| Combat contracts and later simulation | `packages/combat` | `protocol`, `content` |
| Economy contracts | `packages/economy` | `protocol`, `content` |
| Authoritative match logic | `packages/engine` | `protocol`, `content`, `combat`, `economy` |
| AI decisions | `packages/ai` | engine-facing packages; emits `PlayerCommand` |
| 3D presentation | `packages/rendering` | `protocol` (snapshots only) |
| HUD and game UI | `packages/ui` | `protocol` |
| Audio buses | `packages/audio` | none of the simulation packages required |
| Test fixtures | `packages/testing` | simulation and content packages |
| CLIs | `packages/tools` | `content`, Node filesystem |
| Browser app | `apps/client` | presentation packages |
| Authoritative host | `apps/server` | engine, content, ai, protocol |

Rendering, UI, and audio must not mutate authoritative state. Clients send commands; they do not apply private rules.

## Naming

- Packages: `@cinderwell/<name>`
- Files: kebab-case
- Types and interfaces: PascalCase
- Commands and events: `snake_case` string literals in a `type` field
- Content ids: stable original strings, never reference-game champion names as shipped content
- Ability behaviour: typed handler ids, never evaluated strings

## Events

Gameplay events use `gameEventSchema` in `packages/protocol/src/events.ts`. Every event carries sequence, phase, priority, owner, and optional source event. New event types extend the discriminated union; do not add untyped event bags.

## Schemas

Zod schemas are the runtime source of truth. Export matching TypeScript interfaces. Parse at package boundaries. Content validation fails clearly; never substitute a generic effect for unsupported content.

## Tests

- Unit tests live next to packages or under `tests/`
- Schema tests must include a rejection case
- Do not claim performance or match-batch results that were not executed
- `pnpm test` is the Wave 0 gate

## Branching

- `main` is the integration branch
- Feature work happens on dedicated branches
- Open a pull request; do not merge unless asked
- Do not force-push shared branches
