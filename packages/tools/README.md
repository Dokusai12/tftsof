# `@cinderwell/tools`

Internal developer helpers for Cinderwell matches. They call the authoritative engine. They are **disabled unless** `developerFlag` is an explicit enable value (`true`, `"1"`, or `"true"`), and they are **rejected for ordinary multiplayer clients** even if that flag is set.

Environment variable: `CINDERWELL_DEVELOPER_TOOLS`. Hosts must still pass audience themselves. A client must not be able to turn these helpers on.

## Helpers

- `addGold`
- `setLevel`
- `spawnChampion` (current match content / shared pool, via `MatchEngine.grantUnit`)
- `inspectPlayer`
- `inspectSharedPool`
- `exportMatchSnapshot` / `restoreMatchSnapshot`

Gold and level changes go through engine save/restore because the Wave 1 engine has no first-class developer mutators. After those calls, use `tools.getEngine()`.

## Limits

- No in-game developer panel. This package is headless.
- The multiplayer server does not yet host matches or enforce this gate on the wire.
- Spawn is legal only in setup, shop refresh, or planning, matching `grantUnit`.
- Default matches use the internal slice fixture, not a release content pack.
