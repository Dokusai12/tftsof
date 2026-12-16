import type { AxialCoord } from "@cinderwell/protocol";

import {
  compareHex,
  hexDistance,
  hexKey,
  isInBounds,
  neighbors,
  type CombatBoardBounds,
} from "./hex-grid.js";

export interface PathfindRequest {
  readonly start: AxialCoord;
  readonly isGoal: (coord: AxialCoord) => boolean;
  readonly isBlocked: (coord: AxialCoord) => boolean;
  readonly bounds: CombatBoardBounds;
  readonly heuristicTarget: AxialCoord;
  readonly attackRange: number;
}

interface SearchNode {
  readonly coord: AxialCoord;
  readonly g: number;
  readonly f: number;
}

function heuristic(coord: AxialCoord, target: AxialCoord, attackRange: number): number {
  return Math.max(0, hexDistance(coord, target) - attackRange);
}

function compareNodes(left: SearchNode, right: SearchNode): number {
  if (left.f !== right.f) {
    return left.f - right.f;
  }
  if (left.g !== right.g) {
    return right.g - left.g;
  }
  return compareHex(left.coord, right.coord);
}

/**
 * Deterministic A* on the hex grid. Occupied tiles are blocked unless they are
 * the start hex. Returns the path from start to a goal, inclusive.
 */
export function findHexPath(request: PathfindRequest): AxialCoord[] | null {
  const { start, isGoal, isBlocked, bounds, heuristicTarget, attackRange } = request;
  if (!isInBounds(start, bounds)) {
    return null;
  }
  if (isGoal(start)) {
    return [start];
  }

  const startKey = hexKey(start);
  const open: SearchNode[] = [
    {
      coord: start,
      g: 0,
      f: heuristic(start, heuristicTarget, attackRange),
    },
  ];
  const bestG = new Map<string, number>([[startKey, 0]]);
  const parents = new Map<string, string | null>([[startKey, null]]);
  const closed = new Set<string>();

  while (open.length > 0) {
    open.sort(compareNodes);
    const current = open.shift();
    if (current === undefined) {
      break;
    }
    const currentKey = hexKey(current.coord);
    if (closed.has(currentKey)) {
      continue;
    }
    closed.add(currentKey);

    if (isGoal(current.coord)) {
      return reconstruct(parents, current.coord);
    }

    for (const next of neighbors(current.coord, bounds)) {
      const nextKey = hexKey(next);
      if (closed.has(nextKey)) {
        continue;
      }
      if (isBlocked(next)) {
        continue;
      }
      const tentativeG = current.g + 1;
      const known = bestG.get(nextKey);
      if (known !== undefined && tentativeG >= known) {
        continue;
      }
      bestG.set(nextKey, tentativeG);
      parents.set(nextKey, currentKey);
      open.push({
        coord: next,
        g: tentativeG,
        f: tentativeG + heuristic(next, heuristicTarget, attackRange),
      });
    }
  }

  return null;
}

function reconstruct(
  parents: Map<string, string | null>,
  goal: AxialCoord,
): AxialCoord[] {
  const path: AxialCoord[] = [goal];
  let key: string | null = hexKey(goal);
  while (key !== null) {
    const parentKey: string | null = parents.get(key) ?? null;
    if (parentKey === null) {
      break;
    }
    const [qText, rText] = parentKey.split(",");
    path.push({ q: Number(qText), r: Number(rText) });
    key = parentKey;
  }
  path.reverse();
  return path;
}

export function firstStep(path: readonly AxialCoord[] | null): AxialCoord | null {
  if (path === null || path.length < 2) {
    return null;
  }
  return path[1] ?? null;
}
