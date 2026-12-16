import { z } from "zod";

/**
 * Axial hex coordinates. Graphical board mapping must use these engine coordinates.
 * Board dimensions are ruleset parameters, not frozen Wave 0 constants.
 */
export interface AxialCoord {
  readonly q: number;
  readonly r: number;
}

export const axialCoordSchema = z.strictObject({
  q: z.number().int(),
  r: z.number().int(),
});

export interface CubeCoord {
  readonly q: number;
  readonly r: number;
  readonly s: number;
}

export const cubeCoordSchema = z
  .strictObject({
    q: z.number().int(),
    r: z.number().int(),
    s: z.number().int(),
  })
  .refine((value) => value.q + value.r + value.s === 0, {
    error: "Cube coordinates must satisfy q + r + s = 0.",
  });

export function axialToCube(coord: AxialCoord): CubeCoord {
  return { q: coord.q, r: coord.r, s: -coord.q - coord.r };
}

export function cubeToAxial(coord: CubeCoord): AxialCoord {
  return { q: coord.q, r: coord.r };
}
