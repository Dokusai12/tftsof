export const TRAIT_PALETTE_IDS = [
  "kilnborn",
  "tideglass",
  "rootchoir",
  "skyloom",
  "hollowcourt",
  "sunvein",
  "frostkiln",
  "nightorchard",
  "firsthearth",
  "glasscrown",
  "hollowregent",
  "sunwell",
  "slice",
] as const;

export type TraitPaletteId = (typeof TRAIT_PALETTE_IDS)[number];

export interface TraitPalette {
  readonly body: string;
  readonly accent: string;
  readonly glow: string;
  readonly trim: string;
}

export const TRAIT_PALETTES: Record<TraitPaletteId, TraitPalette> = {
  kilnborn: { body: "#8a4a2c", accent: "#e08a45", glow: "#ff8a32", trim: "#e0b878" },
  tideglass: { body: "#3d7a84", accent: "#8ed8d2", glow: "#b8fff6", trim: "#e4f8f4" },
  rootchoir: { body: "#5a6a38", accent: "#9bb85a", glow: "#d4e888", trim: "#c4a060" },
  skyloom: { body: "#5a6e8c", accent: "#d8e4f4", glow: "#c0e4ff", trim: "#f0e4b8" },
  hollowcourt: { body: "#4a4046", accent: "#b09070", glow: "#e0bc88", trim: "#ead8b0" },
  sunvein: { body: "#b07c38", accent: "#f4cc68", glow: "#ffe8a0", trim: "#fff6d8" },
  frostkiln: { body: "#5a7384", accent: "#b4dce8", glow: "#e4f8ff", trim: "#f2fafc" },
  nightorchard: { body: "#5a3c6c", accent: "#c894e0", glow: "#e8c0f8", trim: "#f0d8f8" },
  firsthearth: { body: "#6a3a24", accent: "#ff7a2c", glow: "#ffc070", trim: "#f0c080" },
  glasscrown: { body: "#2f7484", accent: "#c8f6f0", glow: "#f0fffc", trim: "#f8fffe" },
  hollowregent: { body: "#2c282e", accent: "#8a7060", glow: "#c4a888", trim: "#e0c8a0" },
  sunwell: { body: "#d8b45c", accent: "#fff6d0", glow: "#fffbe8", trim: "#ffe8a8" },
  slice: { body: "#7a4c32", accent: "#e8a060", glow: "#ffae58", trim: "#f0d4b0" },
};
