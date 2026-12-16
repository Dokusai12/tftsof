import {
  INTERNAL_SLICE_BASE_STATS,
  INTERNAL_SLICE_PACK,
  INTERNAL_SLICE_PACK_ID,
  createMatchEngine,
  type MatchEngine,
} from "@cinderwell/engine";

import type { DeveloperToolsAccess } from "../src/developer/access.js";

export const SLICE_CHAMPION_ID = "cinderwell-ashling";

export function createToolsMatch(seed = "cinderwell-tools-test"): MatchEngine {
  const engine = createMatchEngine({
    seed,
    contentPackId: INTERNAL_SLICE_PACK_ID,
    matchId: `match-${seed}`,
    contentPack: INTERNAL_SLICE_PACK,
    combatStatsByChampionId: INTERNAL_SLICE_BASE_STATS,
  });
  engine.startFromLobby();
  return engine;
}

export const LOCAL_DEVELOPER_ACCESS: DeveloperToolsAccess = {
  developerFlag: true,
  audience: "local_developer",
};

export const DISABLED_ACCESS: DeveloperToolsAccess = {
  developerFlag: false,
  audience: "local_developer",
};

export const ORDINARY_MULTIPLAYER_ACCESS: DeveloperToolsAccess = {
  developerFlag: true,
  audience: "ordinary_multiplayer_client",
};
