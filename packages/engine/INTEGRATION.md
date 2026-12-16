# Wave 1 headless integration notes

This branch wires the match engine to `packages/economy` and `packages/combat` so a seeded eight-player match can roll shops, buy and sell through the shared pool, deploy units, simulate combat, apply player damage from the combat result, and continue.

These notes are integration assumptions for the internal slice. They are not official Set 19 or patch 19.2 rules.

## Starting gold

Research recorded starting gold as unavailable. No opened official or table page stated a value.

**Labelled assumption for this slice:** each player starts with **4 gold**.

That number exists so a player can buy one fixture champion during the first planning phase, including a 3-cost offer if early experience raises shop odds. It is not presented as an official rule. `packages/economy` still records starting gold as unavailable / null.

## Fixture roster

The slice uses the original internal fixture in `packages/engine/src/content/internal-slice-roster.ts`.

- It is not the Cinderwell release content pack.
- Champion names, ids, and combat stats are original placeholders for this slice.
- Combat stats on `CombatInput` are fight-time values snapshotted from the board. Star health and attack-damage multipliers reuse the partially verified community percentages already labelled in the combat package.

## Combat

Combat phases call `simulateCombat` and apply the returned `CombatResult`. The engine does not accept a predetermined winner.

Combat still reports a labelled survivor-count `playerDamage` placeholder. The engine applies match-level player damage from the partially verified stage table plus 1 per surviving unit. Minimum 1 damage, timeout double-loss, and PvE loss damage remain unverified and are labelled in `src/combat/player-damage.ts`. The `maxRounds` cap is a last resort only.

## Still not playable

No 3D client, match UI, AI opponents, items, augments, shared draft, opening-encounter choices, abilities, or multiplayer host. Empty PvE and later systems remain incomplete. Do not treat this slice as a playable game.
