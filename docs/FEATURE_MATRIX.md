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
| Original complete content pack | Integrated | Local match loads the original 94-champion roster pack when it validates |
| AI opponents | Integrated | Local match opponents use packages/ai; not the finished full-game AI |
| 3D arena and match UI | In development | Live match uses the original stylized kiln-well arena and distinct unfinished champion silhouettes keyed by champion id; not finished production art |
| Audio playback | Integrated | Shop and combat cues play from the generated audio package |
| Private multiplayer | Not started | Health endpoint only |
| Replays and inspection | Not started | |
| Playwright full-match e2e | Not started | Script documented as unavailable |
| Headless match batches | Not started | Script documented as unavailable |
