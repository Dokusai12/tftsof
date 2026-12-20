import { benchHex } from "../hex/layout.js";
import { CINDERWELL_ROSTER_SILHOUETTES } from "../characters/silhouette-catalog.js";
import type { ArenaUnitView, ArenaViewState } from "../arena/arena-view.js";

export const PRESENTATION_DEMO_DISCLAIMER =
  "Presentation demo only. This view does not host match rules, shops, or combat simulation.";

function unit(
  instanceId: string,
  championId: string,
  hex: { q: number; r: number },
  side: ArenaUnitView["side"],
  healthRatio = 1,
): ArenaUnitView {
  const recipe = CINDERWELL_ROSTER_SILHOUETTES.find((entry) => entry.championId === championId);
  return {
    instanceId,
    championId,
    hex,
    side,
    label: recipe?.name ?? championId,
    healthRatio,
    selected: false,
    alive: true,
  };
}

export function createPlanningPresentationSnapshot(): ArenaViewState {
  const units: ArenaUnitView[] = [
    unit("p-wicklet", "cinderwell-wicklet", { q: 1, r: 3 }, "ally"),
    unit("p-brasslet", "cinderwell-brasslet", { q: 3, r: 3 }, "ally"),
    unit("p-glasskip", "cinderwell-glasskip", { q: 5, r: 3 }, "ally"),
    unit("p-sapweaver", "cinderwell-sapweaver", { q: 2, r: 1 }, "ally"),
    unit("p-sunmote", "cinderwell-sunmote", { q: 4, r: 1 }, "ally"),
    unit("p-firstspark", "cinderwell-firstspark", { q: 3, r: 2 }, "ally", 0.62),
    unit("b-nightseed", "cinderwell-nightseed", benchHex(0), "bench"),
    unit("b-frostnib", "cinderwell-frostnib", benchHex(2), "bench"),
    unit("b-hollowpip", "cinderwell-hollowpip", benchHex(4), "bench"),
    unit("b-vesper", "cinderwell-vesperkiln", benchHex(7), "bench"),
  ];
  return {
    mode: "planning",
    columns: 7,
    planningRows: 4,
    combatRows: 8,
    benchSlots: 9,
    units,
    selectedHex: { q: 3, r: 2 },
  };
}

export function createCombatPresentationSnapshot(): ArenaViewState {
  const units: ArenaUnitView[] = [
    unit("a-brasslet", "cinderwell-brasslet", { q: 2, r: 3 }, "ally", 0.8),
    unit("a-tidehook", "cinderwell-tidehook", { q: 4, r: 3 }, "ally"),
    unit("a-skyreel", "cinderwell-skyreel", { q: 1, r: 1 }, "ally"),
    unit("a-groveheart", "cinderwell-groveheart", { q: 5, r: 1 }, "ally", 0.44),
    unit("a-solwell", "cinderwell-solwell", { q: 3, r: 0 }, "ally"),
    unit("e-kilnsovereign", "cinderwell-kilnsovereign", { q: 3, r: 5 }, "enemy", 0.7),
    unit("e-frostqueen", "cinderwell-frostqueen", { q: 2, r: 6 }, "enemy"),
    unit("e-aurelglass", "cinderwell-aurelglass", { q: 5, r: 6 }, "enemy", 0.55),
    unit("e-umbrabailiff", "cinderwell-umbrabailiff", { q: 3, r: 7 }, "enemy"),
    unit("e-nightmatron", "cinderwell-nightmatron", { q: 1, r: 5 }, "enemy"),
  ];
  return {
    mode: "combat",
    columns: 7,
    planningRows: 4,
    combatRows: 8,
    benchSlots: 9,
    units,
    selectedHex: null,
  };
}

export function createLineupPresentationSnapshot(): ArenaViewState {
  const featured = [
    "cinderwell-wicklet",
    "cinderwell-brasslet",
    "cinderwell-glasskip",
    "cinderwell-sapweaver",
    "cinderwell-nightseed",
    "cinderwell-vesperkiln",
    "cinderwell-aurelglass",
  ];
  const units = featured.map((championId, index) =>
    unit(`line-${championId}`, championId, { q: index, r: 2 }, "ally"),
  );
  return {
    mode: "planning",
    columns: 7,
    planningRows: 4,
    combatRows: 8,
    benchSlots: 9,
    units,
    selectedHex: null,
  };
}

export function presentationSnapshotHasNoCommands(state: ArenaViewState): boolean {
  return !("commands" in state) && !("match" in state) && !("gold" in state);
}
