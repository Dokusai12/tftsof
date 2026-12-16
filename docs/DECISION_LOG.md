# Decision log

Verified on 16 December 2026 against the npm registry and vendor notes.

## Runtime and package manager

| Choice | Version | Notes |
| --- | --- | --- |
| Node.js | 22.24.0 in this environment; engines `>=22.12.0` | Matches Vite 8 engine range |
| pnpm | 10.33.4 | Current environment version. npm latest is 12.29.0; Wave 0 pins the installed 10.x line via `packageManager`. |

## Language

| Choice | Version | Notes |
| --- | --- | --- |
| TypeScript | **6.0.3** | Strict mode, project references |
| TypeScript latest | 7.0.2 | Current stable native compiler. Deferred because TypeScript 7.0 ships without a compiler API and `typescript-eslint` 8.76.0 peers `typescript >=4.8.4 <6.1.0`. Revisit when lint tooling supports 7.x or the official dual-compiler alias is adopted. |

## Preferred stack

| Package | Version | Role |
| --- | --- | --- |
| react / react-dom | 19.3.1 | Client shell |
| vite | 8.4.4 | Client bundler |
| @vitejs/plugin-react | 6.3.1 | React plugin for Vite 8 |
| three | 0.187.0 | Rendering dependency reserved for later arena work |
| @react-three/fiber | 9.8.2 | Installed on the client for later 3D work; unused by the foundation page |
| @react-three/drei | 10.7.9 | Same as Fiber |
| zustand | 5.1.0 | Installed for later client state; unused by the foundation page |
| zod | 4.6.7 | Runtime schemas |
| vitest | 5.1.2 | Unit tests |
| fast-check | 4.11.0 | Installed in `@cinderwell/testing` for later property tests |
| playwright / @playwright/test | 1.66.0 available | Not installed yet; `pnpm test:e2e` is unavailable until a playable client exists |
| tsx | 4.23.16 | Run TypeScript tools and the server shell |
| @types/node | 22.20.8 | Matches the Node 22 runtime |

## Networking

Authoritative multiplayer will use Node. The brief allows WebSockets or Colyseus (`colyseus` 0.18.12 / `ws` 8.23.3 were current at verification). Wave 0 does not choose a socket library because no room protocol is implemented.

## Branding

Working title: **Cinderwell**. Original name, no Riot marks or shipped reference-game content.

## Module format

Workspace libraries are ESM and currently export TypeScript source so Vite, Vitest, and tsx can consume them before a dist packaging pass.

## Intentionally unused in Wave 0 UI

Three.js, React Three Fiber, Drei, and Zustand are installed because they are the preferred client stack. The Wave 0 client is a foundation page, not a mock match.
