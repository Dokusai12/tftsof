import { ExtrudeGeometry, Shape, type BufferGeometry } from "three";

export const HEX_TILE_RADIUS = 0.9;
export const HEX_TILE_HEIGHT = 0.14;

/** Pointy-top hex in the XZ plane, vertex toward +Z. */
export function pointyHexCorners(radius: number): ReadonlyArray<readonly [number, number]> {
  const corners: Array<readonly [number, number]> = [];
  for (let i = 0; i < 6; i += 1) {
    const angle = Math.PI / 2 + (i * Math.PI) / 3;
    corners.push([radius * Math.cos(angle), radius * Math.sin(angle)]);
  }
  return corners;
}

export function createPointyHexShape(radius: number): Shape {
  const shape = new Shape();
  const corners = pointyHexCorners(radius);
  const first = corners[0];
  if (first === undefined) {
    throw new Error("Hex shape requires six corners.");
  }
  // Shape lives in XY; after rotateX(-PI/2), shape Y maps to -Z, so store -z.
  shape.moveTo(first[0], -first[1]);
  for (let i = 1; i < corners.length; i += 1) {
    const corner = corners[i];
    if (corner === undefined) {
      continue;
    }
    shape.lineTo(corner[0], -corner[1]);
  }
  shape.closePath();
  return shape;
}

export function createHexPrismGeometry(
  radius = HEX_TILE_RADIUS,
  height = HEX_TILE_HEIGHT,
): BufferGeometry {
  const geometry = new ExtrudeGeometry(createPointyHexShape(radius), {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.035,
    bevelSegments: 1,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.computeVertexNormals();
  return geometry;
}

export function createHexRimGeometry(radius = HEX_TILE_RADIUS + 0.045): BufferGeometry {
  const outer = createPointyHexShape(radius);
  const inner = createPointyHexShape(radius - 0.07);
  outer.holes.push(inner);
  const geometry = new ExtrudeGeometry(outer, {
    depth: 0.035,
    bevelEnabled: false,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.computeVertexNormals();
  return geometry;
}
