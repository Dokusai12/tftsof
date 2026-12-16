# Architecture

Cinderwell separates authoritative gameplay, presentation, and content.

## Runtime split

- **Simulation** (`engine`, `combat`, `economy`, `content`, `ai`, `protocol`) is TypeScript that must run in Node without a browser.
- **Presentation** (`rendering`, `ui`, `audio`, `apps/client`) reads snapshots and sends commands.
- **Host** (`apps/server`) will own authoritative multiplayer later. Wave 0 only exposes a health shell.

## Package graph

```text
protocol
content -> protocol
combat -> protocol, content
economy -> protocol, content
engine -> protocol, content, combat, economy
ai -> engine, combat, economy, content, protocol
rendering -> protocol
ui -> protocol
audio
testing -> engine, content, protocol
tools -> content, protocol
client -> ui, rendering, audio, protocol, engine (local single-player host only)
server -> engine, ai, content, tools, protocol
```

TypeScript project references encode this graph. `apps/client` is typechecked separately because Vite uses bundler module resolution.

## Contracts

Public contracts live in:

- `packages/protocol/src/match-state.ts`
- `packages/protocol/src/player-state.ts`
- `packages/protocol/src/commands.ts`
- `packages/protocol/src/events.ts`
- `packages/content/src/schemas/definitions.ts`
- `packages/content/src/schemas/pack.ts`
- `packages/content/src/packs/loader.ts`
- `packages/combat/src/simulation/contracts.ts`

Zod schemas validate unknown input. Interfaces describe the same shapes for TypeScript consumers.

## Determinism

Authoritative randomness uses `createSeededRng` in `packages/engine/src/random/rng.ts`. Simulation packages must not call `Math.random`. Rendering frame rate must not affect later combat results.

## Content packs

The engine loads content through `ContentPackLoader`. The default pack is original and currently a schema stub at `assets/packs/cinderwell-core-stub/pack.json`. A later licensed reference pack must load through the same interface.

## Deferred implementation

Match lifecycle, combat ticks, shops, AI, 3D arena, audio playback, IndexedDB history, WebSockets/Colyseus, and workers are specified for later waves. Wave 0 only freezes boundaries and contracts.
