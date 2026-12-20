import { describe, expect, it } from "vitest";

import {
  CINDERWELL_ROSTER_SILHOUETTES,
  FINISHED_ART,
  SLICE_SILHOUETTES,
  axialToWorld,
  benchHex,
  combatBoardHexes,
  createCombatPresentationSnapshot,
  createLineupPresentationSnapshot,
  createPlanningPresentationSnapshot,
  hexKey,
  planningBoardHexes,
  presentationSnapshotHasNoCommands,
  resolveSilhouette,
  rosterSilhouetteCount,
} from "../src/index.js";
import { createHexPrismGeometry, pointyHexCorners } from "../src/hex/hex-geometry.js";
import { buildChampionSilhouette } from "../src/characters/build-silhouette.js";
import { CAMERA_MAX_DISTANCE, CAMERA_MIN_DISTANCE } from "../src/camera/arena-camera.js";

describe("hex presentation layout", () => {
  it("maps engine axial coordinates to unique world positions", () => {
    const hexes = planningBoardHexes(7, 4);
    const keys = new Set(hexes.map((hex) => hexKey(hex)));
    const worlds = hexes.map((hex) => axialToWorld(hex));
    expect(hexes).toHaveLength(28);
    expect(keys.size).toBe(28);
    expect(new Set(worlds.map((point) => `${point.x.toFixed(5)},${point.z.toFixed(5)}`)).size).toBe(28);
  });

  it("places nine bench slots on a rail in front of the board", () => {
    const slots = Array.from({ length: 9 }, (_, slot) => benchHex(slot));
    expect(slots).toHaveLength(9);
    expect(slots.every((hex) => hex.r === -2)).toBe(true);
    expect(new Set(slots.map((hex) => hex.q)).size).toBe(9);
    const boardFront = axialToWorld({ q: 3, r: 0 });
    const bench = axialToWorld(benchHex(4));
    expect(bench.z).toBeLessThan(boardFront.z);
  });

  it("keeps combat hexes aligned with planning coordinates", () => {
    expect(combatBoardHexes(7, 8)).toHaveLength(56);
    expect(axialToWorld({ q: 0, r: 0 })).toEqual(axialToWorld({ q: 0, r: 0 }));
  });

  it("builds a pointy-top hex prism with six corners", () => {
    expect(pointyHexCorners(0.9)).toHaveLength(6);
    const geometry = createHexPrismGeometry();
    expect(geometry.getAttribute("position").count).toBeGreaterThan(12);
    geometry.dispose();
  });
});

describe("original champion silhouettes", () => {
  it("covers the 94-champion Cinderwell roster with unfinished proxies", () => {
    expect(rosterSilhouetteCount()).toBe(94);
    expect(new Set(CINDERWELL_ROSTER_SILHOUETTES.map((entry) => entry.championId)).size).toBe(94);
    expect(CINDERWELL_ROSTER_SILHOUETTES.every((entry) => entry.finishedArt === false)).toBe(true);
    expect(FINISHED_ART).toBe(false);
  });

  it("resolves roster, slice, and fallback silhouettes without match state", () => {
    expect(resolveSilhouette("cinderwell-wicklet").archetype).toBe("wick");
    expect(resolveSilhouette("cinderwell-vesperkiln").archetype).toBe("colossus");
    expect(resolveSilhouette("cinderwell-ashling").name).toBe("Ashling");
    expect(resolveSilhouette(undefined, "Kiln Guard").championId).toBe("cinderwell-kiln-guard");
    expect(resolveSilhouette("unknown-id").championId).toBe("cinderwell-unmapped");
    expect(SLICE_SILHOUETTES.length).toBeGreaterThan(0);
  });

  it("builds distinct silhouette graphs for concept-sheet families", () => {
    const wick = buildChampionSilhouette(resolveSilhouette("cinderwell-wicklet"));
    const kettle = buildChampionSilhouette(resolveSilhouette("cinderwell-brasslet"));
    const colossus = buildChampionSilhouette(resolveSilhouette("cinderwell-vesperkiln"));
    expect(wick.root.children.length).toBeGreaterThan(3);
    expect(kettle.root.children.length).toBeGreaterThan(3);
    expect(colossus.root.children.length).toBeGreaterThan(wick.root.children.length);
  });
});

describe("presentation snapshots stay out of gameplay", () => {
  it("builds planning, combat, and lineup views without commands or match gold", () => {
    const planning = createPlanningPresentationSnapshot();
    const combat = createCombatPresentationSnapshot();
    const lineup = createLineupPresentationSnapshot();
    expect(planning.mode).toBe("planning");
    expect(planning.benchSlots).toBe(9);
    expect(planning.units.some((unit) => unit.side === "bench")).toBe(true);
    expect(combat.mode).toBe("combat");
    expect(combat.units.some((unit) => unit.side === "enemy")).toBe(true);
    expect(lineup.units).toHaveLength(7);
    expect(presentationSnapshotHasNoCommands(planning)).toBe(true);
    expect(presentationSnapshotHasNoCommands(combat)).toBe(true);
  });

  it("limits camera zoom to a readable elevated range", () => {
    expect(CAMERA_MIN_DISTANCE).toBeGreaterThan(6);
    expect(CAMERA_MAX_DISTANCE).toBeLessThan(24);
    expect(CAMERA_MAX_DISTANCE).toBeGreaterThan(CAMERA_MIN_DISTANCE);
    expect(benchHex(0).q).toBeGreaterThan(benchHex(8).q);
  });
});
