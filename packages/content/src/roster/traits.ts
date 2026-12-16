import { traitIdSchema } from "@cinderwell/protocol";

import type { TraitDefinition } from "../schemas/definitions.js";

function trait(id: string, name: string, breakpoints: readonly number[]): TraitDefinition {
  return {
    id: traitIdSchema.parse(id),
    name,
    breakpoints,
  };
}

/**
 * Original Cinderwell traits used by the roster.
 * Breakpoints live in content data. Trait combat effects are not in the
 * shared trait schema and are not implemented in this pass.
 */
export const CINDERWELL_TRAITS: readonly TraitDefinition[] = [
  trait("cinderwell-kilnborn", "Kilnborn", [2, 4, 6]),
  trait("cinderwell-tideglass", "Tideglass", [2, 4, 6]),
  trait("cinderwell-rootchoir", "Rootchoir", [2, 4, 6]),
  trait("cinderwell-skyloom", "Skyloom", [3, 5, 7]),
  trait("cinderwell-hollowcourt", "Hollowcourt", [2, 4, 6]),
  trait("cinderwell-sunvein", "Sunvein", [2, 4, 6]),
  trait("cinderwell-frostkiln", "Frostkiln", [2, 4, 6]),
  trait("cinderwell-nightorchard", "Nightorchard", [3, 5, 7]),
  trait("cinderwell-warden", "Warden", [2, 4, 6]),
  trait("cinderwell-hexbinder", "Hexbinder", [2, 4, 6]),
  trait("cinderwell-longshot", "Longshot", [2, 4, 6]),
  trait("cinderwell-veinrunner", "Veinrunner", [2, 4, 6]),
  trait("cinderwell-anvilkin", "Anvilkin", [2, 4, 6]),
  trait("cinderwell-hearthkeeper", "Hearthkeeper", [2, 4]),
  trait("cinderwell-kindler", "Kindler", [2, 4]),
  trait("cinderwell-sparrer", "Sparrer", [2, 4, 6]),
  trait("cinderwell-cinderseer", "Cinderseer", [2, 4]),
  trait("cinderwell-wellward", "Wellward", [2, 4]),
  trait("cinderwell-prismthread", "Prismthread", [2, 4]),
  trait("cinderwell-firsthearth", "Firsthearth", [1]),
  trait("cinderwell-glasscrown", "Glasscrown", [1]),
  trait("cinderwell-hollowregent", "Hollowregent", [1]),
  trait("cinderwell-sunwell-oracle", "Sunwell Oracle", [1]),
];
