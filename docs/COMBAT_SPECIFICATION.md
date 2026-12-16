# Combat specification

Wave 0 freezes combat **contracts**, not a combat loop.

## Input

`CombatInput` includes:

- seed
- attacker and defender board snapshots
- ruleset version
- content version
- match versions
- active modifiers

## Result

`CombatResult` includes:

- winner (`attacker`, `defender`, or `draw`)
- duration in integer ticks
- surviving units
- events
- statistics
- player damage
- final state hash

## Intended engine properties

Later combat work must be deterministic, discrete-time, and seeded. Targeting, movement, hex pathfinding, abilities, damage types, crowd control, summons, and termination rules belong in `packages/combat`. Rendering must not change results. Combat must terminate.

## Current implementation

`simulateCombat` throws `CombatNotImplementedError`. There is no fake combat loop.

## Tests still required later

Every champion ability will need at least one deterministic test. That work cannot start until original abilities and a real simulator exist.
