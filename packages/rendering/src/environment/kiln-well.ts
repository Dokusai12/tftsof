import {
  BoxGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  FogExp2,
  Group,
  Mesh,
  PlaneGeometry,
  PointLight,
  Scene,
  SphereGeometry,
  TorusGeometry,
} from "three";

import { ARENA_PALETTE, standardMaterial } from "../materials/kiln-materials.js";
import { boardCentroid } from "../hex/layout.js";

export interface KilnWellEnvironment {
  readonly root: Group;
  readonly lanterns: readonly PointLight[];
}

export function applyKilnAtmosphere(scene: Scene): void {
  scene.background = new Color(ARENA_PALETTE.sky);
  scene.fog = new FogExp2(ARENA_PALETTE.fog, 0.028);
}

export function createKilnWellEnvironment(columns: number, rows: number): KilnWellEnvironment {
  const root = new Group();
  root.name = "kiln-well-environment";
  const centroid = boardCentroid(columns, rows);
  const stone = standardMaterial(ARENA_PALETTE.wellStone, { roughness: 0.92, metalness: 0.04 });
  const rim = standardMaterial(ARENA_PALETTE.wellRim, { roughness: 0.7, metalness: 0.18 });
  const brass = standardMaterial(ARENA_PALETTE.brass, { roughness: 0.38, metalness: 0.62 });
  const tower = standardMaterial(ARENA_PALETTE.tower, { roughness: 0.78, metalness: 0.1 });
  const furnace = standardMaterial(ARENA_PALETTE.furnace, {
    roughness: 0.3,
    emissive: ARENA_PALETTE.furnace,
    emissiveIntensity: 0.9,
  });

  const floor = new Mesh(new CylinderGeometry(16.5, 17.2, 0.45, 28), stone);
  floor.position.set(centroid.x, -0.38, centroid.z);
  floor.receiveShadow = true;
  root.add(floor);

  const inner = new Mesh(new CylinderGeometry(12.4, 12.6, 0.12, 28), rim);
  inner.position.set(centroid.x, -0.12, centroid.z);
  inner.receiveShadow = true;
  root.add(inner);

  const wellGlow = new Mesh(
    new CylinderGeometry(3.4, 3.6, 0.04, 24),
    standardMaterial("#4a2010", { emissive: "#ff5a18", emissiveIntensity: 0.55, roughness: 0.4 }),
  );
  wellGlow.position.set(centroid.x, -0.04, centroid.z + 1.4);
  root.add(wellGlow);

  const ring = new Mesh(new TorusGeometry(12.8, 0.16, 8, 36), brass);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(centroid.x, 0.02, centroid.z);
  root.add(ring);

  const lanterns: PointLight[] = [];
  const towerOffsets: Array<readonly [number, number]> = [
    [-13.2, -10.4],
    [13.4, -10.1],
    [-12.4, 11.2],
    [12.6, 11.0],
  ];
  for (const [ox, oz] of towerOffsets) {
    const x = centroid.x + ox;
    const z = centroid.z + oz;
    const shaft = new Mesh(new BoxGeometry(1.5, 5.4, 1.5), tower);
    shaft.position.set(x, 2.4, z);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    root.add(shaft);
    const cap = new Mesh(new ConeGeometry(1.15, 1.1, 4), rim);
    cap.position.set(x, 5.6, z);
    cap.rotation.y = Math.PI / 4;
    cap.castShadow = true;
    root.add(cap);
    const mouth = new Mesh(new BoxGeometry(0.7, 0.9, 0.12), furnace);
    mouth.position.set(x, 1.5, z + (oz > 0 ? -0.78 : 0.78));
    root.add(mouth);
    const light = new PointLight("#ff7a32", 1.3, 10, 1.8);
    light.position.set(x, 1.7, z);
    root.add(light);
    lanterns.push(light);
  }

  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2 + 0.2;
    const x = centroid.x + Math.cos(angle) * 13.4;
    const z = centroid.z + Math.sin(angle) * 13.4;
    const pillar = new Mesh(new CylinderGeometry(0.22, 0.28, 1.6, 7), rim);
    pillar.position.set(x, 0.7, z);
    pillar.castShadow = true;
    root.add(pillar);
    const lamp = new Mesh(new SphereGeometry(0.12, 8, 6), furnace);
    lamp.position.set(x, 1.6, z);
    root.add(lamp);
  }

  for (let i = 0; i < 9; i += 1) {
    const x = centroid.x - 14 + i * 3.4;
    const height = 2.2 + ((i * 17) % 5) * 0.55;
    const block = new Mesh(new BoxGeometry(1.6, height, 1.4), stone);
    block.position.set(x, height / 2 - 0.2, centroid.z - 16.5);
    root.add(block);
  }

  const farWall = new Mesh(
    new PlaneGeometry(42, 16),
    standardMaterial("#1a100c", { roughness: 1, metalness: 0 }),
  );
  farWall.position.set(centroid.x, 6, centroid.z - 20);
  root.add(farWall);

  return { root, lanterns };
}
