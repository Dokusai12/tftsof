import { Group, Mesh, type Object3D } from "three";

import { glassMaterial, standardMaterial } from "../materials/kiln-materials.js";
import { assembleChampionFigure } from "./build-figure.js";
import { figurePlanFor } from "./champion-figure-plans.js";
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
  const plan = figurePlanFor(recipe.championId);

  assembleChampionFigure(
    root,
    plan,
    {
      body: standardMaterial(palette.body, { roughness: 0.55, metalness: 0.12 }),
      accent: standardMaterial(palette.accent, { roughness: 0.4, metalness: 0.28 }),
      trim: standardMaterial(palette.trim, { roughness: 0.35, metalness: 0.45 }),
      glow: standardMaterial(palette.glow, {
        roughness: 0.25,
        metalness: 0.05,
        emissive: palette.glow,
        emissiveIntensity: 0.85,
      }),
      glass: glassMaterial(palette.accent, palette.glow),
    },
    flicker,
  );

  root.scale.setScalar(recipe.scale);
  root.traverse((child) => {
    if (child instanceof Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return { root, flicker };
}

export function silhouetteMeshSignature(recipe: SilhouetteRecipe): string {
  const built = buildChampionSilhouette(recipe);
  const parts: string[] = [];
  built.root.traverse((child) => {
    if (child instanceof Mesh) {
      parts.push(
        `${child.geometry.type}:${child.position.x.toFixed(3)},${child.position.y.toFixed(3)},${child.position.z.toFixed(3)}`,
      );
    }
  });
  return parts.sort().join("|");
}
