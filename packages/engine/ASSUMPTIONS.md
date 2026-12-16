# Engine numerical assumptions

These values are **labelled assumptions** used by the Cinderwell match engine. They are **not** official Set 19 or patch 19.2 rules.

Repository `docs/MECHANICS.md` still says numerical rules are unfrozen. Project research in the coordinator store records verification status separately. Until economy and combat packages own sourced tables, the engine needs placeholders so lobby-to-results matches can run, save, and terminate.

| Placeholder | Engine value | Why it is an assumption |
| --- | --- | --- |
| Player count | 8 | Partially verified community rule; not restated in opened 19.2 notes |
| Starting health | 100 | Partially verified community rule |
| Starting gold | 4 | Integration assumption so the slice can buy; research did not find a starting-gold value. Not an official rule. See INTEGRATION.md |
| Starting level / XP | 1 / 0 | Level 1 start is conventional; XP to level 2 has conflicting tables |
| Shop offer slots | 5 empty placeholders | Brief describes five offers; shop rolling belongs to economy and is not implemented here |
| Bench slots | 9 | Partially verified community board description |
| Board | 7 columns, 4 deployment rows | Partially verified community board description |
| Unit cap | Equal to level, max 10 | Partially verified; level 11 is out of this engine's cap |
| Buy XP | 4 gold for 4 XP | Partially verified tables; still unfrozen in repo mechanics |
| Passive XP | 2 per completed round | Partially verified tables |
| XP curve | 2, 2, 6, 10, 20, 36, 60, 68, 68 | Mixed verification; 1→2 uses 2 because sources conflict |
| Base income | 0 on 1-1; then 2, 2, 3, 4, then 5 | 1-1 was unstated; later values are partially verified tables |
| Interest | +1 per 10 gold, cap +5, computed on gold held at income | Cap/table partially verified; timing unverified |
| Streak gold | 2–4: +1, 5: +2, 6+: +3 | Partially verified Set 19 tables |
| PvP win gold | +1 | Partially verified tables |
| PvE streaks | Unchanged; no PvE streak gold | PvE streak gold was not stated |
| Sell value | 1-star full cost; upgraded copies minus 1 unless cost is 1; unknown cost sells for 0 | Partially verified wiki rule; unknown cost is an engine fallback |
| Elimination | Health at or below 0 | Partially verified community rule |
| Simultaneous elimination rank | Higher remaining health, then player id | Exact official tie-break was not found |
| Last two double KO | Higher remaining health, then player id, is winner | Same tie-break assumption |
| Odd player ghost | Lowest remaining unpaired player faces a ghost of another living board | Ghost armies exist; pairing algorithm unverified |
| Ghost damage | Ghost win deals the submitted player damage; ghost loss deals 0 | Unverified community description |
| Stage base player damage | 0, 2, 6, 7, 10, 12, 17, then 150 at stage 8+ | Partially verified Set 19 tables in project mechanics research. Not restated in patch 19.2 notes |
| Survivor player damage | +1 per surviving unit, regardless of cost or star | TFT Flow and TFTClimb statement. NoxuTFT cost/star sentence is unresolved |
| Minimum 1 damage on a loss | Not applied | Unverified wiki statement |
| Timeout as a loss for both players | Not applied; draws deal 0 | Unverified wiki statement |
| PvE loss player damage | Same stage formula if the player loses a PvE fight | Unverified; no official Set 19 PvE damage rule was opened |
| Draw damage | Draws deal 0 | Combat result has one damage field; timeout double-loss is unverified |
| Max rounds | 80, then remaining players ranked by health | Safety cap so matches terminate; not a reference rule. Last resort only |
| Planning / combat timers | None; host advances planning and submits combat results | Per-round timers were not found |
| Shop refresh / buy / reroll | Empty offers stay empty; `refresh_shop` and unaffordable buys reject | Economy shop rolling is a separate package |

Combat winners are **not** invented by this engine. The engine builds `CombatInput` snapshots and resolves them with `simulateCombat`. `CombatResult.playerDamage` remains a combat-package survivor-count placeholder because `CombatInput` has no stage. The match engine applies the labelled stage table above when reducing player health.
