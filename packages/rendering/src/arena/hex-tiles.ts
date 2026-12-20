import type { AxialCoord } from "@cinderwell/protocol";
import { Group, Mesh, MeshStandardMaterial } from "three";

import { axialToWorld, hexKey } from "../hex/layout.js";
import { createHexPrismGeometry, createHexRimGeometry } from "../hex/hex-geometry.js";
import { ARENA_PALETTE, standardMaterial } from "../materials/kiln-materials.js";

export type TileKind = "ally" | "enemy" | "bench" | "midline";

export interface TileRecord {
  readonly group: Group;
  readonly hitMesh: Mesh;
  readonly face: Mesh;
  readonly rim: Mesh;
  readonly hex: AxialCoord;
  readonly kind: TileKind;
  readonly benchSlot: number | null;
}

const SHARED_PRISM = createHexPrismGeometry();
const SHARED_RIM = createHexRimGeometry();

export function tileKindForHex(
  hex: AxialCoord,
  mode: "planning" | "combat",
  planningRows: number,
  bench: boolean,
): TileKind {
  if (bench) {
    return "bench";
  }
  if (mode === "combat" && hex.r === planningRows) {
    return "midline";
  }
  if (mode === "combat" && hex.r >= planningRows) {
    return "enemy";
  }
  return "ally";
}

export function createTileRecord(
  hex: AxialCoord,
  kind: TileKind,
  benchSlot: number | null,
): TileRecord {
  const group = new Group();
  const colors = colorsForKind(kind);
  const face = new Mesh(SHARED_PRISM, standardMaterial(colors.face, { roughness: 0.58, metalness: 0.12 }));
  face.receiveShadow = true;
  face.castShadow = true;
  const rim = new Mesh(SHARED_RIM, standardMaterial(colors.rim, { roughness: 0.34, metalness: 0.55 }));
  rim.position.y = 0.13;
  rim.receiveShadow = true;
  group.add(face);
  group.add(rim);
  const world = axialToWorld(hex);
  group.position.set(world.x, kind === "bench" ? 0.08 : 0, world.z);
  face.userData = { hex, kind, benchSlot, hexKey: hexKey(hex) };
  rim.userData = face.userData;
  group.userData = face.userData;
  return { group, hitMesh: face, face, rim, hex, kind, benchSlot };
}

export function paintTile(tile: TileRecord, selected: boolean): void {
  const colors = colorsForKind(tile.kind);
  const face = tile.face.material as MeshStandardMaterial;
  const rim = tile.rim.material as MeshStandardMaterial;
  if (selected) {
    face.color.set(ARENA_PALETTE.selected);
    face.emissive.set("#6a3a12");
    face.emissiveIntensity = 0.35;
    rim.color.set("#ffe0a8");
  } else {
    face.color.set(colors.face);
    face.emissive.set("#000000");
    face.emissiveIntensity = 0;
    rim.color.set(colors.rim);
  }
}

function colorsForKind(kind: TileKind): { face: string; rim: string } {
  switch (kind) {
    case "enemy":
      return { face: ARENA_PALETTE.enemyTileTop, rim: "#8aa0aa" };
    case "bench":
      return { face: ARENA_PALETTE.benchTile, rim: ARENA_PALETTE.brass };
    case "midline":
      return { face: "#6a3820", rim: ARENA_PALETTE.midline };
    case "ally":
      return { face: ARENA_PALETTE.allyTileTop, rim: ARENA_PALETTE.brass };
  }
}
