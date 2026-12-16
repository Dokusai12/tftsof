# Cinderwell economy tables

These tables drive `packages/economy`. They are **not** official Teamfight Tactics patch 19.2 rules.

Official 19.1 and 19.2 pages opened for this project did not restate starting gold, shop odds, or pool sizes. Community Set 19 tables are stored here only as labelled **partially verified** or **unverified** figures. Conflict priority remains: official patch notes, then official mechanical documentation, then labelled tables.

Research freeze: patch 19.2, published 15 December 2026. Table record date: 16 December 2026.

## Unavailable

| Rule | Status | Notes |
| --- | --- | --- |
| Starting gold | unavailable | No opened source stated a value. Cinderwell does not invent one. |
| Round 1-1 base income | unverified | Opened tables start at 1-2. |
| Level 11 XP requirement | unverified | Shop odds for level 11 exist as a community table; XP cost does not. |
| Interest timing versus passive income | unverified | Wiki says interest is calculated first. Hooks take the gold amount the caller supplies. |
| PvE streak gold | unverified | Not stated in opened Set 19 tables. |
| Shop reservation in patch 19.2 | unverified | Implemented from historical official notes and community observation, not from 19.2 notes. |
| Empty tier leaves an empty slot | unverified | Required handling for depleted pools. Cost odds are not redistributed. |
| Unlockable copies before anyone unlocks | assumption | Copies are created in the shared pool. Shops hide locked unlockables from players who have not unlocked them. |
| 4-star combine | unverified | Not implemented. Default combine stops at 3-star. |

## Partially verified community tables

Used as Cinderwell operating values, still not official 19.2:

- Five shop offers
- Shop odds by level 1–11, including the Set 19 level 7 row `16/30/43/10/1`
- Pool copies: 30 / 25 / 18 / 10 / 9
- 7-cost champions roll in the 5-cost odds column
- Base income 1-2 through 2-2 onward
- Interest +1 per 10 gold, cap +5
- PvP win gold +1
- Streak gold +1 / +2 / +3 from lengths 2 / 5 / 6
- Reroll cost 2
- Buy XP: 4 gold for 4 XP
- Passive XP: 2 per round
- Sell values from the wiki champion table, including the 1-cost upgrade exception
- Bench size 9 as a buy-placement hook

## Verified

- Champions costing more than 5 gold have 9 copies (patch 19.1)
- Selling an unlockable returns it to the shared pool (patch 19.1)
- Level 7 to 8 costs 60 XP (patch 19.1)

## Unverified choices recorded in code

- XP to reach level 2 is stored as 0 because wiki, OP.GG, and NoxuTFT say the level is free, while TFT Flow says 2. Status remains unverified.
- Level 7 shop odds use the Set 19 table row, not the stale wiki row.

## Rejected stale rows

- Wiki shop odds level 7: `19/30/40/10/1`
- Wiki streak gold starting at 3–4 rather than 2
