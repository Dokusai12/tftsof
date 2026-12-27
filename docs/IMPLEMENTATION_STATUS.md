# Implementation status

Wave: 0 foundation  
Playable: no

## Implemented or tested

- Workspace install, typecheck, client/server shells, and content validation command
- Shared contracts for match state, player state, commands, events, content, combat input/result, and pack loading
- Seeded RNG
- Schema rejection of an invalid content stub

## Stubs

- Match creation and command application throw until Wave 1
- Combat simulation throws
- Economy shop rolling throws
- AI command selection throws
- Rendering package only probes WebGL2
- UI package only exposes foundation branding
- Audio package only exposes bus defaults
- Server hosts `/health` and does not run matches
- Client shows a non-playable foundation page
- Content pack contains no champions, items, augments, or encounters

## Not started

All standard match phases, economy simulation, combat, AI, full UI, multiplayer, replays, e2e playthroughs, and match-batch simulation.
