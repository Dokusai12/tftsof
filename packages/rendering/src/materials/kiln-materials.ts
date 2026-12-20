import { Color, MeshPhysicalMaterial, MeshStandardMaterial } from "three";

export function standardMaterial(
  color: string,
  options: {
    readonly roughness?: number;
    readonly metalness?: number;
    readonly emissive?: string;
    readonly emissiveIntensity?: number;
    readonly transparent?: boolean;
    readonly opacity?: number;
  } = {},
): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: new Color(color),
    roughness: options.roughness ?? 0.62,
    metalness: options.metalness ?? 0.08,
    emissive: new Color(options.emissive ?? "#000000"),
    emissiveIntensity: options.emissiveIntensity ?? 0,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
  });
}

export function glassMaterial(color: string, glow: string): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({
    color: new Color(color),
    roughness: 0.12,
    metalness: 0.05,
    transmission: 0.35,
    thickness: 0.4,
    transparent: true,
    opacity: 0.82,
    emissive: new Color(glow),
    emissiveIntensity: 0.28,
  });
}

export const ARENA_PALETTE = {
  sky: "#140e0c",
  fog: "#1c120e",
  wellStone: "#2a1c16",
  wellRim: "#4a3428",
  brass: "#b8863a",
  allyTile: "#5a3a28",
  allyTileTop: "#6e4a32",
  enemyTile: "#2e3a42",
  enemyTileTop: "#3d4c56",
  benchTile: "#3a2a22",
  midline: "#c45a28",
  selected: "#f0c27a",
  tower: "#3a281e",
  furnace: "#ff6a22",
} as const;
