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
- Strategic AI opponents from packages/ai
- Original roster pack in the local match when the pack loads
- Combat ability simulator, with original handlers called only where combat can apply every emitted effect
- Generated audio cues for shop and combat events
- Match-ending stage player damage
- Live planning and combat board uses the original stylized kiln-well arena and distinct champion silhouettes keyed by champion id

## Stubs and unfinished

- Champion figures are labelled unfinished stylized silhouettes, not finished production art. The unmapped kiln token remains an unfinished proxy
- Internal slice fixture remains the fallback if the roster pack fails to load
- Roster handlers whose effects combat cannot apply
- Items, augments, shared draft, opening-encounter choices, unlocks, PvE, loot
- Multiplayer host, replays UI, Playwright full-match e2e, match-batch simulation

## Not started

Complete content pack, intelligent strategic AI, production 3D art, private multiplayer, and release verification.
