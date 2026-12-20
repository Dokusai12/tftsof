import {
  BoxGeometry,
  CapsuleGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  SphereGeometry,
  TorusGeometry,
  type Material,
  type Object3D,
} from "three";

import { glassMaterial, standardMaterial } from "../materials/kiln-materials.js";
import { TRAIT_PALETTES } from "./palettes.js";
import type { SilhouetteRecipe } from "./silhouette-catalog.js";

export interface BuiltSilhouette {
  readonly root: Group;
  readonly flicker: Object3D[];
}

export function buildChampionSilhouette(recipe: SilhouetteRecipe): BuiltSilhouette {
  const palette = TRAIT_PALETTES[recipe.palette];
  const root = new Group();
  root.name = recipe.championId;
  const flicker: Object3D[] = [];

  const bodyMat = standardMaterial(palette.body, { roughness: 0.55, metalness: 0.12 });
  const accentMat = standardMaterial(palette.accent, { roughness: 0.4, metalness: 0.28 });
  const trimMat = standardMaterial(palette.trim, { roughness: 0.35, metalness: 0.45 });
  const glowMat = standardMaterial(palette.glow, {
    roughness: 0.25,
    metalness: 0.05,
    emissive: palette.glow,
    emissiveIntensity: 0.85,
  });
  const glass = glassMaterial(palette.accent, palette.glow);

  switch (recipe.archetype) {
    case "wick":
      buildWick(root, bodyMat, accentMat, trimMat, glowMat, flicker);
      break;
    case "kettle":
      buildKettle(root, bodyMat, accentMat, trimMat, glowMat, flicker);
      break;
    case "hopper":
      buildHopper(root, glass, accentMat, glowMat, flicker);
      break;
    case "vine":
      buildVine(root, bodyMat, accentMat, glowMat, flicker);
      break;
    case "sprite":
      buildSprite(root, bodyMat, accentMat, glowMat, flicker);
      break;
    case "runner":
      buildHumanoid(root, bodyMat, accentMat, trimMat, glowMat, 0.92, flicker);
      break;
    case "bow":
      buildHumanoid(root, bodyMat, accentMat, trimMat, glowMat, 1, flicker);
      break;
    case "scribe":
      buildHumanoid(root, bodyMat, accentMat, trimMat, glowMat, 0.96, flicker);
      addHood(root, bodyMat);
      break;
    case "seer":
      buildHumanoid(root, bodyMat, accentMat, trimMat, glowMat, 1, flicker);
      addCloak(root, bodyMat);
      break;
    case "tank":
      buildTank(root, bodyMat, accentMat, trimMat, glowMat, flicker);
      break;
    case "lens":
      buildHumanoid(root, bodyMat, accentMat, trimMat, glowMat, 1.02, flicker);
      break;
    case "brute":
      buildBrute(root, bodyMat, accentMat, trimMat, glowMat, flicker);
      break;
    case "bloom":
      buildBloom(root, bodyMat, accentMat, glowMat, flicker);
      break;
    case "sovereign":
      buildSovereign(root, bodyMat, accentMat, trimMat, glowMat, flicker);
      break;
    case "colossus":
      buildColossus(root, bodyMat, accentMat, trimMat, glowMat, flicker);
      break;
    case "leviathan":
      buildLeviathan(root, glass, accentMat, trimMat, glowMat, flicker);
      break;
    case "bailiff":
      buildBailiff(root, bodyMat, accentMat, trimMat, glowMat, flicker);
      break;
    case "oracle":
      buildOracle(root, bodyMat, accentMat, trimMat, glowMat, flicker);
      break;
    case "mite":
      buildMite(root, bodyMat, glowMat, flicker);
      break;
  }

  addAccessory(root, recipe.accessory, accentMat, trimMat, glowMat, glass, flicker);
  root.scale.setScalar(recipe.scale);
  root.traverse((child) => {
    if (child instanceof Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return { root, flicker };
}

function add(
  parent: Object3D,
  geometry: Mesh["geometry"],
  material: Material,
  x: number,
  y: number,
  z: number,
  rx = 0,
  ry = 0,
  rz = 0,
  sx = 1,
  sy = 1,
  sz = 1,
): Mesh {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.scale.set(sx, sy, sz);
  parent.add(mesh);
  return mesh;
}

function buildWick(
  root: Group,
  body: Material,
  accent: Material,
  trim: Material,
  glow: Material,
  flicker: Object3D[],
): void {
  add(root, new CylinderGeometry(0.045, 0.055, 0.28, 6), body, -0.07, 0.16, 0);
  add(root, new CylinderGeometry(0.045, 0.055, 0.28, 6), body, 0.07, 0.16, 0);
  add(root, new CapsuleGeometry(0.11, 0.22, 4, 8), body, 0, 0.46, 0);
  add(root, new SphereGeometry(0.09, 10, 8), accent, 0, 0.7, 0.01);
  const flame = add(root, new ConeGeometry(0.07, 0.16, 7), glow, 0, 0.86, 0);
  flicker.push(flame);
  add(root, new CylinderGeometry(0.018, 0.018, 0.95, 6), trim, 0.16, 0.52, 0.02, 0, 0, -0.12);
  const tip = add(root, new SphereGeometry(0.05, 8, 6), glow, 0.2, 1.02, 0.02);
  flicker.push(tip);
}

function buildKettle(
  root: Group,
  body: Material,
  accent: Material,
  trim: Material,
  glow: Material,
  flicker: Object3D[],
): void {
  add(root, new CylinderGeometry(0.08, 0.1, 0.16, 7), body, -0.1, 0.1, 0.04);
  add(root, new CylinderGeometry(0.08, 0.1, 0.16, 7), body, 0.1, 0.1, 0.04);
  add(root, new CylinderGeometry(0.22, 0.26, 0.38, 10), body, 0, 0.4, 0);
  add(root, new CylinderGeometry(0.16, 0.18, 0.08, 10), trim, 0, 0.62, 0);
  add(root, new CylinderGeometry(0.05, 0.06, 0.12, 8), accent, 0, 0.72, 0);
  add(root, new BoxGeometry(0.16, 0.1, 0.04), glow, 0, 0.38, 0.24);
  const heart = add(root, new SphereGeometry(0.06, 8, 6), glow, 0, 0.38, 0.26);
  flicker.push(heart);
  add(root, new SphereGeometry(0.03, 6, 5), trim, -0.16, 0.48, 0.16);
  add(root, new SphereGeometry(0.03, 6, 5), trim, 0.16, 0.48, 0.16);
  add(root, new SphereGeometry(0.03, 6, 5), trim, -0.16, 0.32, 0.16);
  add(root, new SphereGeometry(0.03, 6, 5), trim, 0.16, 0.32, 0.16);
}

function buildHopper(
  root: Group,
  glass: Material,
  accent: Material,
  glow: Material,
  flicker: Object3D[],
): void {
  add(root, new CylinderGeometry(0.02, 0.025, 0.28, 5), accent, -0.1, 0.16, 0.06, 0.3, 0, 0.4);
  add(root, new CylinderGeometry(0.02, 0.025, 0.28, 5), accent, 0.1, 0.16, 0.06, 0.3, 0, -0.4);
  add(root, new CylinderGeometry(0.02, 0.025, 0.26, 5), accent, -0.08, 0.15, -0.08, -0.25, 0, 0.3);
  add(root, new CylinderGeometry(0.02, 0.025, 0.26, 5), accent, 0.08, 0.15, -0.08, -0.25, 0, -0.3);
  add(root, new SphereGeometry(0.2, 12, 10), glass, 0, 0.42, 0, 0, 0, 0, 1, 1.15, 0.9);
  const core = add(root, new SphereGeometry(0.07, 8, 6), glow, 0, 0.44, 0.04);
  flicker.push(core);
  add(root, new ConeGeometry(0.05, 0.18, 5), glass, -0.08, 0.66, -0.02, 0.2, 0, 0.4);
  add(root, new ConeGeometry(0.05, 0.18, 5), glass, 0.08, 0.66, -0.02, 0.2, 0, -0.4);
  add(root, new ConeGeometry(0.04, 0.14, 5), glass, 0, 0.68, -0.06, -0.4, 0, 0);
}

function buildVine(
  root: Group,
  body: Material,
  accent: Material,
  glow: Material,
  flicker: Object3D[],
): void {
  add(root, new ConeGeometry(0.26, 0.55, 7), body, 0, 0.3, 0);
  add(root, new SphereGeometry(0.16, 8, 6), accent, 0, 0.58, 0, 0, 0, 0, 1.1, 0.7, 1);
  add(root, new SphereGeometry(0.08, 8, 6), body, 0, 0.62, 0.08);
  const bud = add(root, new SphereGeometry(0.05, 7, 6), glow, 0.12, 0.7, 0.04);
  flicker.push(bud);
  add(root, new CylinderGeometry(0.02, 0.03, 0.34, 5), accent, -0.16, 0.4, 0.04, 0, 0, 0.7);
  add(root, new CylinderGeometry(0.02, 0.03, 0.34, 5), accent, 0.16, 0.4, 0.04, 0, 0, -0.7);
}

function buildSprite(
  root: Group,
  body: Material,
  accent: Material,
  glow: Material,
  flicker: Object3D[],
): void {
  add(root, new CylinderGeometry(0.02, 0.025, 0.16, 5), body, -0.05, 0.1, 0);
  add(root, new CylinderGeometry(0.02, 0.025, 0.16, 5), body, 0.05, 0.1, 0);
  add(root, new SphereGeometry(0.12, 8, 6), body, 0, 0.3, 0);
  add(root, new TorusGeometry(0.13, 0.035, 6, 12, Math.PI), accent, 0, 0.42, 0, Math.PI / 2, 0, 0);
  const seed = add(root, new SphereGeometry(0.045, 7, 6), glow, 0, 0.34, 0.08);
  flicker.push(seed);
}

function buildHumanoid(
  root: Group,
  body: Material,
  accent: Material,
  trim: Material,
  glow: Material,
  height: number,
  flicker: Object3D[],
): void {
  add(root, new CylinderGeometry(0.05, 0.06, 0.3 * height, 6), body, -0.07, 0.16, 0);
  add(root, new CylinderGeometry(0.05, 0.06, 0.3 * height, 6), body, 0.07, 0.16, 0);
  add(root, new CapsuleGeometry(0.12, 0.26 * height, 4, 8), body, 0, 0.5 * height, 0);
  add(root, new SphereGeometry(0.095, 10, 8), accent, 0, 0.78 * height, 0.01);
  add(root, new CylinderGeometry(0.035, 0.04, 0.26, 6), body, -0.16, 0.5, 0.02, 0, 0, 0.4);
  add(root, new CylinderGeometry(0.035, 0.04, 0.26, 6), body, 0.16, 0.5, 0.02, 0, 0, -0.4);
  add(root, new BoxGeometry(0.2, 0.06, 0.08), trim, 0, 0.4, 0.08);
  const eye = add(root, new SphereGeometry(0.02, 6, 5), glow, 0.03, 0.8 * height, 0.08);
  flicker.push(eye);
}

function addHood(root: Group, body: Material): void {
  add(root, new ConeGeometry(0.14, 0.16, 7), body, 0, 0.86, -0.02, 0.2, 0, 0);
}

function addCloak(root: Group, body: Material): void {
  add(root, new ConeGeometry(0.2, 0.42, 7), body, 0, 0.4, -0.08, 0.15, 0, 0);
}

function buildTank(
  root: Group,
  body: Material,
  accent: Material,
  trim: Material,
  glow: Material,
  flicker: Object3D[],
): void {
  add(root, new CylinderGeometry(0.08, 0.1, 0.22, 7), body, -0.11, 0.13, 0);
  add(root, new CylinderGeometry(0.08, 0.1, 0.22, 7), body, 0.11, 0.13, 0);
  add(root, new BoxGeometry(0.38, 0.4, 0.26), body, 0, 0.46, 0);
  add(root, new BoxGeometry(0.42, 0.1, 0.28), trim, 0, 0.68, 0);
  add(root, new BoxGeometry(0.16, 0.14, 0.12), accent, 0, 0.8, 0.02);
  const visor = add(root, new BoxGeometry(0.12, 0.04, 0.04), glow, 0, 0.8, 0.08);
  flicker.push(visor);
}

function buildBrute(
  root: Group,
  body: Material,
  accent: Material,
  trim: Material,
  glow: Material,
  flicker: Object3D[],
): void {
  add(root, new CylinderGeometry(0.09, 0.11, 0.26, 7), body, -0.12, 0.15, 0);
  add(root, new CylinderGeometry(0.09, 0.11, 0.26, 7), body, 0.12, 0.15, 0);
  add(root, new CapsuleGeometry(0.18, 0.28, 4, 8), body, 0, 0.52, 0);
  add(root, new SphereGeometry(0.12, 8, 7), accent, 0, 0.84, 0.02);
  add(root, new BoxGeometry(0.28, 0.08, 0.16), trim, 0, 0.7, 0.02);
  const core = add(root, new SphereGeometry(0.05, 7, 6), glow, 0, 0.52, 0.16);
  flicker.push(core);
}

function buildBloom(
  root: Group,
  body: Material,
  accent: Material,
  glow: Material,
  flicker: Object3D[],
): void {
  add(root, new CylinderGeometry(0.06, 0.08, 0.28, 6), body, -0.08, 0.16, 0);
  add(root, new CylinderGeometry(0.06, 0.08, 0.28, 6), body, 0.08, 0.16, 0);
  add(root, new CapsuleGeometry(0.13, 0.28, 4, 8), body, 0, 0.52, 0);
  add(root, new SphereGeometry(0.1, 8, 7), accent, 0, 0.8, 0);
  for (let i = 0; i < 5; i += 1) {
    const angle = (i / 5) * Math.PI * 2;
    add(root, new SphereGeometry(0.07, 7, 6), accent, Math.cos(angle) * 0.14, 0.92, Math.sin(angle) * 0.14, 0, 0, 0, 1, 0.45, 1);
  }
  const heart = add(root, new SphereGeometry(0.05, 7, 6), glow, 0, 0.92, 0);
  flicker.push(heart);
}

function buildSovereign(
  root: Group,
  body: Material,
  accent: Material,
  trim: Material,
  glow: Material,
  flicker: Object3D[],
): void {
  buildHumanoid(root, body, accent, trim, glow, 1.12, flicker);
  addCloak(root, body);
  add(root, new TorusGeometry(0.12, 0.025, 6, 12), trim, 0, 1.02, 0, Math.PI / 2, 0, 0);
  add(root, new ConeGeometry(0.04, 0.1, 5), trim, 0, 1.12, 0);
}

function buildColossus(
  root: Group,
  body: Material,
  accent: Material,
  trim: Material,
  glow: Material,
  flicker: Object3D[],
): void {
  add(root, new BoxGeometry(0.12, 0.28, 0.12), body, -0.16, 0.16, 0.08);
  add(root, new BoxGeometry(0.12, 0.28, 0.12), body, 0.16, 0.16, 0.08);
  add(root, new BoxGeometry(0.12, 0.28, 0.12), body, -0.16, 0.16, -0.1);
  add(root, new BoxGeometry(0.12, 0.28, 0.12), body, 0.16, 0.16, -0.1);
  add(root, new BoxGeometry(0.46, 0.5, 0.36), body, 0, 0.58, 0);
  add(root, new BoxGeometry(0.28, 0.34, 0.26), accent, 0, 0.98, 0);
  add(root, new CylinderGeometry(0.08, 0.1, 0.28, 8), trim, 0, 1.28, 0);
  add(root, new ConeGeometry(0.12, 0.1, 8), trim, 0, 1.46, 0);
  const heart = add(root, new SphereGeometry(0.1, 8, 7), glow, 0, 0.58, 0.2);
  flicker.push(heart);
  add(root, new BoxGeometry(0.08, 0.16, 0.08), accent, -0.12, 1.08, 0.1);
  add(root, new BoxGeometry(0.08, 0.16, 0.08), accent, 0.12, 1.08, 0.1);
}

function buildLeviathan(
  root: Group,
  glass: Material,
  accent: Material,
  trim: Material,
  glow: Material,
  flicker: Object3D[],
): void {
  add(root, new CylinderGeometry(0.07, 0.09, 0.26, 6), accent, -0.1, 0.15, 0);
  add(root, new CylinderGeometry(0.07, 0.09, 0.26, 6), accent, 0.1, 0.15, 0);
  add(root, new CapsuleGeometry(0.16, 0.36, 4, 8), glass, 0, 0.58, 0);
  add(root, new SphereGeometry(0.12, 10, 8), glass, 0, 0.92, 0.02);
  add(root, new ConeGeometry(0.08, 0.22, 5), glass, -0.1, 1.08, -0.02, 0.3, 0, 0.5);
  add(root, new ConeGeometry(0.08, 0.22, 5), glass, 0.1, 1.08, -0.02, 0.3, 0, -0.5);
  add(root, new ConeGeometry(0.07, 0.24, 5), glass, 0, 1.12, -0.06, -0.2, 0, 0);
  const core = add(root, new SphereGeometry(0.06, 8, 6), glow, 0, 0.6, 0.12);
  flicker.push(core);
  add(root, new TorusGeometry(0.28, 0.02, 6, 16, Math.PI), trim, 0.22, 0.7, 0, 0, 0, Math.PI / 2);
}

function buildBailiff(
  root: Group,
  body: Material,
  accent: Material,
  trim: Material,
  glow: Material,
  flicker: Object3D[],
): void {
  add(root, new CylinderGeometry(0.06, 0.07, 0.32, 6), body, -0.08, 0.18, 0);
  add(root, new CylinderGeometry(0.06, 0.07, 0.32, 6), body, 0.08, 0.18, 0);
  add(root, new ConeGeometry(0.28, 0.85, 8), body, 0, 0.62, 0);
  add(root, new SphereGeometry(0.1, 8, 7), accent, 0, 1.08, 0.02);
  add(root, new ConeGeometry(0.14, 0.18, 7), body, 0, 1.2, -0.02);
  const brand = add(root, new SphereGeometry(0.035, 6, 5), glow, 0, 1.08, 0.1);
  flicker.push(brand);
  add(root, new CylinderGeometry(0.02, 0.025, 1.15, 6), trim, 0.2, 0.62, 0.04);
}

function buildOracle(
  root: Group,
  body: Material,
  accent: Material,
  trim: Material,
  glow: Material,
  flicker: Object3D[],
): void {
  add(root, new ConeGeometry(0.26, 0.7, 8), body, 0, 0.4, 0);
  add(root, new SphereGeometry(0.11, 10, 8), accent, 0, 0.86, 0);
  add(root, new TorusGeometry(0.22, 0.02, 8, 20), trim, 0, 1.08, 0, Math.PI / 2.4, 0, 0);
  add(root, new TorusGeometry(0.16, 0.016, 8, 18), glow, 0, 1.08, 0, Math.PI / 2.1, 0.4, 0);
  const well = add(root, new SphereGeometry(0.07, 8, 7), glow, 0, 0.7, 0.12);
  flicker.push(well);
}

function buildMite(root: Group, body: Material, glow: Material, flicker: Object3D[]): void {
  add(root, new SphereGeometry(0.16, 8, 6), body, 0, 0.18, 0, 0, 0, 0, 1.2, 0.7, 1);
  add(root, new CylinderGeometry(0.015, 0.02, 0.16, 4), body, -0.12, 0.1, 0.06, 0, 0, 0.8);
  add(root, new CylinderGeometry(0.015, 0.02, 0.16, 4), body, 0.12, 0.1, 0.06, 0, 0, -0.8);
  const ember = add(root, new SphereGeometry(0.05, 6, 5), glow, 0, 0.22, 0.1);
  flicker.push(ember);
}

function addAccessory(
  root: Group,
  accessory: SilhouetteRecipe["accessory"],
  accent: Material,
  trim: Material,
  glow: Material,
  glass: Material,
  flicker: Object3D[],
): void {
  switch (accessory) {
    case "staff":
    case "salt_staff":
    case "bark_staff":
    case "edict_staff":
      add(root, new CylinderGeometry(0.018, 0.02, 0.9, 6), trim, 0.2, 0.5, 0.04);
      flicker.push(add(root, new SphereGeometry(0.045, 7, 6), glow, 0.2, 0.98, 0.04));
      break;
    case "longbow":
    case "hail_bow":
    case "needle_bow":
    case "glass_bow":
    case "zenith_bow":
    case "skylance":
      add(root, new TorusGeometry(0.22, 0.016, 6, 14, Math.PI), trim, 0.2, 0.62, 0.02, 0, 0.4, Math.PI / 2);
      break;
    case "hook":
      add(root, new TorusGeometry(0.1, 0.02, 6, 10, Math.PI), trim, 0.22, 0.58, 0.06, 0.4, 0, 0);
      break;
    case "gavel":
    case "crush_gavel":
      add(root, new CylinderGeometry(0.02, 0.02, 0.42, 6), trim, 0.2, 0.55, 0.04);
      add(root, new BoxGeometry(0.16, 0.08, 0.08), accent, 0.2, 0.78, 0.04);
      break;
    case "lens":
    case "sundial":
      add(root, new CylinderGeometry(0.14, 0.14, 0.04, 12), trim, 0, 0.92, 0.12, Math.PI / 2, 0, 0);
      flicker.push(add(root, new SphereGeometry(0.04, 7, 6), glow, 0, 0.92, 0.16));
      break;
    case "sun_halo":
      add(root, new TorusGeometry(0.26, 0.018, 8, 22), glow, 0, 1.16, 0, Math.PI / 2, 0, 0);
      break;
    case "city_bell":
      add(root, new SphereGeometry(0.08, 8, 6), glow, 0, 1.38, 0.02);
      break;
    case "door":
    case "vault_door":
    case "noon_shield":
    case "sand_shield":
    case "ice_ward":
    case "rime_wall":
    case "bark":
      add(root, new BoxGeometry(0.08, 0.36, 0.28), trim, -0.26, 0.5, 0.04);
      break;
    case "censer":
      add(root, new CylinderGeometry(0.015, 0.015, 0.28, 5), trim, 0.18, 0.7, 0.08);
      flicker.push(add(root, new SphereGeometry(0.06, 7, 6), glow, 0.18, 0.52, 0.1));
      break;
    case "moon_pod":
    case "twin_pod":
    case "sap_vial":
      flicker.push(add(root, new SphereGeometry(0.06, 7, 6), glass, 0.16, 0.42, 0.1));
      break;
    case "paper":
    case "writ":
    case "cold_scroll":
    case "ledger":
    case "undertow_script":
      add(root, new BoxGeometry(0.16, 0.2, 0.02), accent, 0.18, 0.52, 0.1, 0.2, 0.3, 0);
      break;
    case "glass_fins":
    case "shard_fan":
    case "spectrum":
      add(root, new ConeGeometry(0.05, 0.2, 4), glass, 0.16, 0.7, 0, 0, 0, -0.6);
      add(root, new ConeGeometry(0.05, 0.2, 4), glass, -0.16, 0.7, 0, 0, 0, 0.6);
      break;
    case "winter_crown":
    case "quake_crown":
    case "tide_crown":
    case "throne":
      add(root, new ConeGeometry(0.05, 0.12, 5), trim, -0.08, 1.08, 0);
      add(root, new ConeGeometry(0.06, 0.16, 5), trim, 0, 1.12, 0);
      add(root, new ConeGeometry(0.05, 0.12, 5), trim, 0.08, 1.08, 0);
      break;
    case "mask":
    case "petal_mask":
      add(root, new BoxGeometry(0.14, 0.08, 0.04), accent, 0, 0.8, 0.1);
      break;
    default:
      flicker.push(add(root, new SphereGeometry(0.035, 6, 5), glow, 0.14, 0.62, 0.12));
      break;
  }
}
