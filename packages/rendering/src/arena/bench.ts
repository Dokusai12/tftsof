import { BoxGeometry, Group, Mesh } from "three";

import { axialToWorld, benchHex } from "../hex/layout.js";
import { ARENA_PALETTE, standardMaterial } from "../materials/kiln-materials.js";

export function createBenchRail(slotCount: number): Group {
  const root = new Group();
  root.name = "bench-rail";
  if (slotCount <= 0) {
    return root;
  }
  const first = axialToWorld(benchHex(0));
  const last = axialToWorld(benchHex(slotCount - 1));
  const midX = (first.x + last.x) / 2;
  const width = Math.abs(last.x - first.x) + 2.2;
  const brass = standardMaterial(ARENA_PALETTE.brass, { roughness: 0.4, metalness: 0.55 });
  const wood = standardMaterial("#3a261c", { roughness: 0.78, metalness: 0.08 });

  const trough = new Mesh(new BoxGeometry(width, 0.16, 1.35), wood);
  trough.position.set(midX, -0.02, first.z);
  trough.receiveShadow = true;
  trough.castShadow = true;
  root.add(trough);

  const back = new Mesh(new BoxGeometry(width, 0.42, 0.1), brass);
  back.position.set(midX, 0.22, first.z - 0.68);
  back.castShadow = true;
  root.add(back);

  const front = new Mesh(new BoxGeometry(width, 0.12, 0.08), brass);
  front.position.set(midX, 0.1, first.z + 0.68);
  root.add(front);

  return root;
}
