# Mechanics

**Numerical rules are not frozen until the sourced research lands.**

This document records the intended mechanical surface of Cinderwell. It does **not** freeze shop odds, pool sizes, XP tables, damage formulas, round schedules, augment odds, or any other numbers. The project brief names a mechanical reference set and patch for later research. Those sources have not been verified in this wave, and Set 19 numbers are not invented here.

## Intended match shape

The product target is an eight-player free-for-all with independent player economies, a shared finite unit pool, planning and combat phases, PvE encounters, shared drafts, elimination, and final placement. Exact schedules, timers, and damage values remain unverified.

## Intended board

The brief asks later work to verify a hex board with deployment rows, a combined combat arena, bench slots, and axial or cube coordinates. Engine contracts already use axial `{ q, r }` coordinates. Column counts, row counts, and bench size are ruleset fields and are currently `null` in the stub pack.

## Intended economy

Later implementation must use tables for income, interest, XP, shop odds, and pool sizes. Contesting a shared pool must matter. Wave 0 defines player gold, shop, and pool state shapes only.

## Intended combat

Combat is intended to be deterministic, discrete-time, seeded, and independent of render frame rate. Targeting, movement, abilities, and termination rules are specified at contract level in `docs/COMBAT_SPECIFICATION.md`. No combat formulas are frozen.

## Research rule

Every important numerical rule needs a source, verification status, and patch version before it becomes a frozen table. Until then, content and engine code must not present guessed numbers as rules.
