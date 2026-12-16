import { GAME_TITLE, GAME_TAGLINE } from "./branding.js";

export { GAME_TITLE, GAME_TAGLINE };
export const UI_PACKAGE_STATUS = "local_match_slice" as const;

export interface FoundationBannerModel {
  readonly title: typeof GAME_TITLE;
  readonly wave: "Wave 1";
  readonly playable: true;
  readonly summary: string;
}

export function createFoundationBanner(): FoundationBannerModel {
  return {
    title: GAME_TITLE,
    wave: "Wave 1",
    playable: true,
    summary:
      "Local single-player match slice. Engine commands drive shops, boards, and simulated combat. Art and opponents are unfinished.",
  };
}

export type { MatchHudModel, ShopSlotModel, StandingModel, BenchSlotModel } from "./match-models.js";
export { MatchHud } from "./match-hud.js";
export { ShopBar } from "./shop-bar.js";
export { BenchBar } from "./bench-bar.js";
export { StandingsPanel } from "./standings-panel.js";
export { LobbyPanel } from "./lobby-panel.js";
export { HexBoard, type HexCellModel } from "./hex-board.js";
