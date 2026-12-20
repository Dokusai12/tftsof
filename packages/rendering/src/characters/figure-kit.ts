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

export interface FigureMaterials {
  readonly body: Material;
  readonly accent: Material;
  readonly trim: Material;
  readonly glow: Material;
  readonly glass: Material;
}

export function addMesh(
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

export function addLegs(
  root: Group,
  material: Material,
  count: number,
  spread: number,
  height: number,
  thick: number,
): void {
  if (count <= 2) {
    addMesh(root, new CylinderGeometry(thick, thick * 1.15, height, 6), material, -spread, height / 2, 0.02);
    addMesh(root, new CylinderGeometry(thick, thick * 1.15, height, 6), material, spread, height / 2, 0.02);
    return;
  }
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + 0.4;
    addMesh(
      root,
      new CylinderGeometry(thick * 0.7, thick, height, 5),
      material,
      Math.cos(angle) * spread,
      height / 2,
      Math.sin(angle) * spread * 0.7,
      0.25,
      0,
      Math.cos(angle) * 0.35,
    );
  }
}

export function glowOrb(root: Group, material: Material, x: number, y: number, z: number, radius: number): Mesh {
  return addMesh(root, new SphereGeometry(radius, 8, 6), material, x, y, z);
}

export const GEO = {
  box: (w: number, h: number, d: number) => new BoxGeometry(w, h, d),
  capsule: (r: number, h: number) => new CapsuleGeometry(r, h, 4, 8),
  cone: (r: number, h: number, seg = 7) => new ConeGeometry(r, h, seg),
  cyl: (rt: number, rb: number, h: number, seg = 8) => new CylinderGeometry(rt, rb, h, seg),
  sphere: (r: number, seg = 10) => new SphereGeometry(r, seg, Math.max(6, seg - 2)),
  torus: (r: number, tube: number, arc = Math.PI * 2) => new TorusGeometry(r, tube, 7, 16, arc),
};
