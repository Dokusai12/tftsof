export const GAME_TITLE = "Cinderwell" as const;
export const GAME_TAGLINE = "An original competitive auto-battler" as const;
export const UI_PACKAGE_STATUS = "foundation_shell" as const;

export interface FoundationBannerModel {
  readonly title: typeof GAME_TITLE;
  readonly wave: "Wave 0";
  readonly playable: false;
  readonly summary: string;
}

export function createFoundationBanner(): FoundationBannerModel {
  return {
    title: GAME_TITLE,
    wave: "Wave 0",
    playable: false,
    summary:
      "Shared contracts, package boundaries, and content-schema validation are in place. Matches are not playable yet.",
  };
}
