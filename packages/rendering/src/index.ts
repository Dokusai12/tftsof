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

export { axialToWorld, benchHex, combatBoardHexes, hexKey, planningBoardHexes, HEX_SIZE } from "./hex/layout.js";
export {
  ArenaView,
  ARENA_ART_DISCLAIMER,
  type ArenaUnitView,
  type ArenaViewHandlers,
  type ArenaViewState,
} from "./arena/arena-view.js";

export const RENDERING_PACKAGE_STATUS = "placeholder_hex_arena" as const;
export const ARENA_STATUS = "placeholder" as const;
export const CAMERA_STATUS = "placeholder" as const;
export const CHARACTERS_STATUS = "placeholder" as const;
export const LIGHTING_STATUS = "placeholder" as const;
