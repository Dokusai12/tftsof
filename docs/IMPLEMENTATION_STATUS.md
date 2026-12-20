# Implementation status

Wave: 1 local match slice  
Playable: local single-player shop, board, and simulated combat only. Not the finished game.

## Implemented or tested

- Workspace install, typecheck, client/server shells, and content validation command
- Shared contracts for match state, player state, commands, events, content, combat input/result, and pack loading
- Seeded RNG
- Headless eight-player match lifecycle, economy shops and shared pools, and deterministic combat simulation
- Local client match screen driven by the real engine: start match, show live stage/gold/level/shop/bench/board/health, buy/sell/refresh/lock/XP/move through commands
- Combat playback from stored simulated results
- Placeholder opponents using simple legal commands, labelled as unfinished AI

## Stubs and unfinished

- Rendering uses labelled original stylized kiln-well presentation and champion silhouette proxies, not finished art
- Internal slice fixture roster, not the release content pack
- AI package still throws; slice opponents live in the client adapter
- Items, augments, shared draft, opening-encounter choices, champion abilities
- Audio playback, multiplayer host, replays UI, Playwright full-match e2e, match-batch simulation

## Not started

Complete content pack, intelligent strategic AI, production 3D art, private multiplayer, and release verification.
