# Cinderwell audio provenance

All sounds in `@cinderwell/audio` are **original procedural PCM** synthesized by `packages/audio/src/generate.ts`. No ripped, extracted, or commercial game audio is used.

| Field | Value |
| --- | --- |
| License | `original-work-cinderwell` |
| Source | generated in this package |
| Sample rate | 22050 Hz mono |
| Playback | Web Audio when available; silent mixer in Node |

## Cue registry

Hashes are FNV-1a over quantized generated samples and are also exported as `AUDIO_PROVENANCE`.

| Cue | Bus | Role |
| --- | --- | --- |
| `shop_refresh` | interface | Shop reroll |
| `buy` | interface | Champion purchase |
| `sell` | interface | Champion sale |
| `combat_start` | combat | Fight start sting |
| `attack` | combat | Basic attack |
| `ability` | combat | Ability cast |
| `hit` | combat | Damage impact |
| `victory` | interface | Round or match win |
| `defeat` | interface | Round or match loss |
| `music_loop` | music | Looping original pad |
| `ambience_loop` | ambience | Looping arena bed |

The machine-readable registry lives in `packages/audio/provenance.json`.

## What this package does not contain

- No files copied from Teamfight Tactics or any other shipped game
- No third-party sample libraries
- No client wiring. `apps/client` does not call this API yet
