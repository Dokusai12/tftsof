# Feature matrix

Statuses: Not started, In development, Implemented, Tested, Integrated, Verified, Blocked.

| Feature | Status | Notes |
| --- | --- | --- |
| pnpm monorepo and package boundaries | Tested | Workspace typecheck is part of `pnpm test` |
| Shared match/player/command/event contracts | Implemented | Schemas and interfaces exist; match flow does not |
| Content schemas and pack loader | Tested | Stub pack validates; invalid stub is rejected |
| Seeded RNG | Tested | Deterministic sequence test |
| Headless engine import | Tested | Engine imports in Node |
| Eight-player match lifecycle | Integrated | Headless engine plus local client host |
| Deterministic combat simulation | Integrated | Client playback follows stored CombatResult events |
| Economy, shops, shared pools | Integrated | Client shop actions send engine commands |
| Original complete content pack | Not started | Internal slice fixture only |
| AI opponents | In development | Slice uses simple legal command play, labelled unfinished |
| 3D arena and match UI | In development | Original stylized kiln-well arena and silhouette proxies; not finished production art |
| Audio playback | Not started | Bus contract only |
| Private multiplayer | Not started | Health endpoint only |
| Replays and inspection | Not started | |
| Playwright full-match e2e | Not started | Script documented as unavailable |
| Headless match batches | Not started | Script documented as unavailable |
