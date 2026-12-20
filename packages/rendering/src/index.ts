export interface RendererCapabilities {
  readonly webgl2: boolean;
  readonly reason: string | null;
}

export function detectWebGl2(canvas?: HTMLCanvasElement): RendererCapabilities {
  if (typeof document === "undefined") {
    return { webgl2: false, reason: "No document is available in this runtime." };
  }
  const target = canvas ?? document.createElement("canvas");
  const context = target.getContext("webgl2");
  if (context === null) {
    return { webgl2: false, reason: "WebGL2 is unavailable; compatibility handling is required." };
  }
  return { webgl2: true, reason: null };
}

export {
  axialToWorld,
  benchHex,
  boardCentroid,
  combatBoardHexes,
  hexKey,
  planningBoardHexes,
  HEX_SIZE,
} from "./hex/layout.js";
export { HEX_TILE_HEIGHT, HEX_TILE_RADIUS, pointyHexCorners } from "./hex/hex-geometry.js";
export {
  ArenaView,
  ARENA_ART_DISCLAIMER,
  type ArenaUnitView,
  type ArenaViewHandlers,
  type ArenaViewState,
} from "./arena/arena-view.js";
export {
  CINDERWELL_ROSTER_SILHOUETTES,
  FALLBACK_SILHOUETTE,
  SLICE_SILHOUETTES,
  resolveSilhouette,
  rosterSilhouetteCount,
  type SilhouetteRecipe,
} from "./characters/silhouette-catalog.js";
export { TRAIT_PALETTES, type TraitPaletteId } from "./characters/palettes.js";
export {
  CAMERA_MAX_DISTANCE,
  CAMERA_MIN_DISTANCE,
} from "./camera/arena-camera.js";
export {
  createCombatPresentationSnapshot,
  createCostBandLineupSnapshot,
  createLineupPresentationSnapshot,
  createPlanningPresentationSnapshot,
  PRESENTATION_DEMO_DISCLAIMER,
  presentationSnapshotHasNoCommands,
} from "./presentation/demo-snapshots.js";
export {
  figurePlanFor,
  unfinishedProxyIds,
  type ChampionFigurePlan,
} from "./characters/champion-figure-plans.js";

export const RENDERING_PACKAGE_STATUS = "stylized_presentation_in_development" as const;
export const ARENA_STATUS = "stylized_in_development" as const;
export const CAMERA_STATUS = "elevated_angled_limited_zoom" as const;
export const CHARACTERS_STATUS = "stylized_silhouettes_unfinished" as const;
export const LIGHTING_STATUS = "kiln_rig" as const;
export const FINISHED_ART = false;
