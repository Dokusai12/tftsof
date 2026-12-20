# Match progression systems

These systems run inside the authoritative match engine. Players act through the same `PlayerCommand` path used for shops and boards.

## Implemented behaviour

- Unlock quests for the 32 unlockable Cinderwell champions
- Original set quests: Hearth Temper, Tide Chart, Choir Verse, Vault Ledger, Glassroad
- Interactive opening encounters through `choose_encounter_option`
- Stage PvE boards with original enemy types
- PvE loot gold and champion grants
- Interactive shared draft rounds through `draft_pick`

## Command path

- `opening_encounter` blocks until every living player sends `choose_encounter_option`
- `shared_draft` blocks until every living player sends `draft_pick`
- Host helpers `skipOpeningEncounter` and `skipSharedDraft` apply default choices for unattended matches
- After an unlock, the next shop roll places that champion in the furthest right shop slot when a copy remains

## Labelled assumptions

Every unlock threshold, set-quest threshold, opening-encounter reward, PvE spawn, loot number, draft offer count, and roster combat-stat placeholder is an assumption. Lowest-health pair release is an unverified community description.

Verified rules used as structure, not as copied content:

- Unlockable champions stay out of a player's shop until unlocked (patch 19.1)
- After unlock, the champion appears in the furthest right shop slot on the next roll (patch 19.1)
- Carousel rounds occur on x-4 from stage 2 (Data Dragon schedule)
- Stage 2 and stage 3 uniform-cost carousels were removed (patch 19.1)

## Still separate

- `apps/client` is not wired to these phases
- Item-catalogue loot and item equips are not part of this pass
- Augment selection still auto-advances
- Combat still does not invoke champion abilities or item handlers
- AI does not yet issue encounter or draft commands
