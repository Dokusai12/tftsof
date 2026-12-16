# Content schema

Content is data-driven. Wave 0 defines schemas and a loader. The default pack is a stub, not a roster.

## Pack

`contentPackSchema` requires:

- `packId`, `packVersion`, `displayName`, `status`, `provenance`
- `ruleset`
- arrays for `champions`, `traits`, `items`, `augments`, `encounters`
- `balance.notes`

`status` is `stub`, `in_development`, or `release`. The current pack uses `stub`.

## Definitions

- Champions: id, name, cost, trait ids, typed `abilityHandlerId`, unlockable flag
- Traits: id, name, breakpoints
- Items: id, name, category, typed `effectHandlerId`
- Augments: id, name, typed handler, `changesMatchRules`
- Encounters: id, name, kind
- Ruleset: version plus nullable dimensional fields and shop-odds rows

Handler ids are identifiers. Arbitrary string evaluation is forbidden.

## Validation

`validateContentPack` parses with Zod, then checks duplicate ids and unknown trait references. Failures return path and message. Unsupported content must not be replaced with a generic effect.

## Loader

`ContentPackLoader.load(packId)` returns a validated `ContentPack` or throws `ContentPackLoadError`. Memory and filesystem loaders share `validateContentPack`.

## Completeness

Wave 3 must add completeness gates for roster size, items, augments, and encounters. Wave 0 only requires the stub to be schema-valid.
