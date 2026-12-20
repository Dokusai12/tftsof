import type { AxialCoord } from "@cinderwell/protocol";
import {
  CircleGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  Raycaster,
  Scene,
  Vector2,
  WebGLRenderer,
} from "three";

import { ArenaCamera } from "../camera/arena-camera.js";
import { buildChampionSilhouette } from "../characters/build-silhouette.js";
import { resolveSilhouette } from "../characters/silhouette-catalog.js";
import { applyKilnAtmosphere, createKilnWellEnvironment } from "../environment/kiln-well.js";
import { benchHex, combatBoardHexes, hexKey, planningBoardHexes } from "../hex/layout.js";
import { createKilnLighting, retargetWellLight, type KilnLightingRig } from "../lighting/kiln-lighting.js";
import { standardMaterial } from "../materials/kiln-materials.js";
import { createBenchRail } from "./bench.js";
import { createTileRecord, paintTile, tileKindForHex, type TileRecord } from "./hex-tiles.js";

export const ARENA_ART_DISCLAIMER =
  "Original stylized Cinderwell presentation. Hex tiles, kiln lighting, and champion silhouettes are in-development proxies, not finished production art.";

export interface ArenaUnitView {
  readonly instanceId: string;
  readonly hex: AxialCoord;
  readonly side: "ally" | "enemy" | "bench";
  readonly label: string;
  readonly healthRatio: number;
  readonly selected: boolean;
  readonly alive: boolean;
  readonly championId?: string;
}

export interface ArenaViewState {
  readonly mode: "planning" | "combat";
  readonly columns: number;
  readonly planningRows: number;
  readonly combatRows: number;
  readonly benchSlots: number;
  readonly units: readonly ArenaUnitView[];
  readonly selectedHex: AxialCoord | null;
}

export interface ArenaViewHandlers {
  readonly onBoardHex?: (hex: AxialCoord) => void;
  readonly onBenchSlot?: (slot: number) => void;
  readonly onUnit?: (instanceId: string) => void;
}

interface UnitRecord {
  readonly root: Group;
  readonly flicker: readonly Mesh[];
  readonly healthFill: Mesh;
  championKey: string;
}

export class ArenaView {
  private readonly renderer: WebGLRenderer;
  private readonly scene: Scene;
  private readonly arenaCamera: ArenaCamera;
  private readonly root: Group;
  private readonly lighting: KilnLightingRig;
  private readonly raycaster = new Raycaster();
  private readonly pointer = new Vector2();
  private readonly tiles: TileRecord[] = [];
  private readonly unitRecords = new Map<string, UnitRecord>();
  private environment: Group | null = null;
  private benchRail: Group | null = null;
  private state: ArenaViewState | null = null;
  private frame = 0;
  private disposed = false;
  private pointerDownAt: { x: number; y: number } | null = null;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly handlers: ArenaViewHandlers = {},
  ) {
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.scene = new Scene();
    applyKilnAtmosphere(this.scene);
    this.arenaCamera = new ArenaCamera(1);
    this.root = new Group();
    this.scene.add(this.root);
    this.lighting = createKilnLighting(this.scene);
    this.canvas.addEventListener("pointerdown", this.onPointerDown);
    this.canvas.addEventListener("pointermove", this.onPointerMove);
    this.canvas.addEventListener("pointerup", this.onPointerUp);
    this.canvas.addEventListener("pointerleave", this.onPointerUp);
    this.canvas.addEventListener("wheel", this.onWheel, { passive: false });
    this.resize();
    this.loop();
  }

  setState(state: ArenaViewState): void {
    const boardChanged =
      this.state === null ||
      this.state.mode !== state.mode ||
      this.state.columns !== state.columns ||
      this.state.planningRows !== state.planningRows ||
      this.state.combatRows !== state.combatRows ||
      this.state.benchSlots !== state.benchSlots;
    this.state = state;
    if (boardChanged) {
      this.rebuildStage(state);
    }
    this.syncTiles(state);
    this.syncUnits(state);
    this.arenaCamera.frame(state);
    const focus = state.mode === "combat" ? state.combatRows : state.planningRows;
    retargetWellLight(this.lighting.well, (state.columns - 1) * 0.85, focus * 0.7);
  }

  resize(): void {
    const width = Math.max(1, this.canvas.clientWidth);
    const height = Math.max(1, this.canvas.clientHeight);
    this.renderer.setSize(width, height, false);
    this.arenaCamera.setAspect(width / height);
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    this.canvas.removeEventListener("pointermove", this.onPointerMove);
    this.canvas.removeEventListener("pointerup", this.onPointerUp);
    this.canvas.removeEventListener("pointerleave", this.onPointerUp);
    this.canvas.removeEventListener("wheel", this.onWheel);
    this.clearUnits();
    this.renderer.dispose();
  }

  private rebuildStage(state: ArenaViewState): void {
    for (const tile of this.tiles) {
      this.root.remove(tile.group);
      disposeMaterial(tile.face);
      disposeMaterial(tile.rim);
    }
    this.tiles.length = 0;
    if (this.environment !== null) {
      this.root.remove(this.environment);
    }
    if (this.benchRail !== null) {
      this.root.remove(this.benchRail);
    }

    const rows = state.mode === "combat" ? state.combatRows : state.planningRows;
    const environment = createKilnWellEnvironment(state.columns, rows);
    this.environment = environment.root;
    this.root.add(environment.root);

    const hexes =
      state.mode === "combat"
        ? combatBoardHexes(state.columns, state.combatRows)
        : planningBoardHexes(state.columns, state.planningRows);
    for (const hex of hexes) {
      const kind = tileKindForHex(hex, state.mode, state.planningRows, false);
      const tile = createTileRecord(hex, kind, null);
      this.tiles.push(tile);
      this.root.add(tile.group);
    }
    if (state.mode === "planning") {
      this.benchRail = createBenchRail(state.benchSlots);
      this.root.add(this.benchRail);
      for (let slot = 0; slot < state.benchSlots; slot += 1) {
        const tile = createTileRecord(benchHex(slot), "bench", slot);
        this.tiles.push(tile);
        this.root.add(tile.group);
      }
    } else {
      this.benchRail = null;
    }
  }

  private syncTiles(state: ArenaViewState): void {
    const selected = state.selectedHex === null ? null : hexKey(state.selectedHex);
    for (const tile of this.tiles) {
      paintTile(tile, selected !== null && hexKey(tile.hex) === selected);
    }
  }

  private syncUnits(state: ArenaViewState): void {
    const seen = new Set<string>();
    for (const unit of state.units) {
      seen.add(unit.instanceId);
      const recipe = resolveSilhouette(unit.championId, unit.label);
      const championKey = `${recipe.championId}:${unit.side}`;
      let record = this.unitRecords.get(unit.instanceId);
      if (record === undefined || record.championKey !== championKey) {
        if (record !== undefined) {
          this.root.remove(record.root);
        }
        record = this.createUnitRecord(unit, championKey);
        this.unitRecords.set(unit.instanceId, record);
        this.root.add(record.root);
      }
      const world = axialToWorldSafe(unit.hex);
      const baseY = (unit.alive ? 0.16 : 0.04) + (unit.side === "bench" ? 0.08 : 0);
      record.root.position.set(world.x, baseY, world.z);
      record.root.userData.baseY = baseY;
      record.root.rotation.y = unit.side === "enemy" ? Math.PI : 0;
      record.root.scale.setScalar(unit.alive ? 1 : 0.55);
      record.root.visible = true;
      const fill = record.healthFill.material as MeshStandardMaterial;
      const ratio = Math.max(0, Math.min(1, unit.healthRatio));
      record.healthFill.scale.x = Math.max(0.05, ratio);
      fill.color.set(ratio < 0.35 ? "#c4452a" : unit.side === "enemy" ? "#d07058" : "#8fbf6a");
      record.root.traverse((child) => {
        if (child instanceof Mesh && child !== record.healthFill) {
          const material = child.material;
          if (material instanceof MeshStandardMaterial) {
            material.emissiveIntensity = unit.selected ? Math.max(material.emissiveIntensity, 0.45) : material.emissiveIntensity;
          }
        }
      });
      record.healthFill.visible = unit.alive;
    }
    for (const [id, record] of this.unitRecords) {
      if (!seen.has(id)) {
        this.root.remove(record.root);
        this.unitRecords.delete(id);
      }
    }
  }

  private createUnitRecord(unit: ArenaUnitView, championKey: string): UnitRecord {
    const recipe = resolveSilhouette(unit.championId, unit.label);
    const built = buildChampionSilhouette(recipe);
    const root = new Group();
    root.add(built.root);
    const shadow = new Mesh(
      new CircleGeometry(0.34, 16),
      standardMaterial("#120c0a", { roughness: 1, transparent: true, opacity: 0.45 }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.01;
    root.add(shadow);
    const healthBack = new Mesh(new PlaneGeometry(0.78, 0.1), standardMaterial("#1a120e", { roughness: 1 }));
    healthBack.position.set(0, 1.28 * recipe.scale, 0);
    const healthFill = new Mesh(
      new PlaneGeometry(0.72, 0.07),
      standardMaterial("#8fbf6a", { roughness: 0.4, emissive: "#8fbf6a", emissiveIntensity: 0.35 }),
    );
    healthFill.position.set(0, 1.28 * recipe.scale, 0.01);
    root.add(healthBack);
    root.add(healthFill);
    root.userData = { instanceId: unit.instanceId };
    built.root.traverse((child) => {
      child.userData = { instanceId: unit.instanceId };
    });
    return {
      root,
      flicker: built.flicker.filter((node): node is Mesh => node instanceof Mesh),
      healthFill,
      championKey,
    };
  }

  private clearUnits(): void {
    for (const record of this.unitRecords.values()) {
      this.root.remove(record.root);
    }
    this.unitRecords.clear();
  }

  private loop = (): void => {
    if (this.disposed) {
      return;
    }
    this.frame = requestAnimationFrame(this.loop);
    const t = performance.now() * 0.004;
    for (const record of this.unitRecords.values()) {
      const baseY = typeof record.root.userData.baseY === "number" ? record.root.userData.baseY : 0.16;
      record.root.position.y = baseY + Math.sin(t + record.root.position.x) * 0.025;
      for (const mesh of record.flicker) {
        mesh.scale.setScalar(0.92 + Math.sin(t * 1.7 + mesh.id) * 0.08);
      }
      record.healthFill.lookAt(this.arenaCamera.camera.position);
    }
    this.renderer.render(this.scene, this.arenaCamera.camera);
  };

  private onPointerDown = (event: PointerEvent): void => {
    this.pointerDownAt = { x: event.clientX, y: event.clientY };
    this.arenaCamera.beginDrag(event.clientX);
  };

  private onPointerMove = (event: PointerEvent): void => {
    this.arenaCamera.dragTo(event.clientX);
  };

  private onPointerUp = (event: PointerEvent): void => {
    const start = this.pointerDownAt;
    this.pointerDownAt = null;
    this.arenaCamera.endDrag();
    if (start === null) {
      return;
    }
    const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y);
    if (moved > 6) {
      return;
    }
    this.pick(event);
  };

  private onWheel = (event: WheelEvent): void => {
    event.preventDefault();
    this.arenaCamera.zoomBy(event.deltaY * 0.01);
  };

  private pick(event: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.arenaCamera.camera);
    const unitRoots = [...this.unitRecords.values()].map((record) => record.root);
    const unitHits = this.raycaster.intersectObjects(unitRoots, true);
    const unitHit = unitHits.find((hit) => typeof hit.object.userData.instanceId === "string");
    if (unitHit !== undefined && typeof unitHit.object.userData.instanceId === "string") {
      this.handlers.onUnit?.(unitHit.object.userData.instanceId);
      return;
    }
    const tileHits = this.raycaster.intersectObjects(
      this.tiles.map((tile) => tile.hitMesh),
      false,
    );
    const tile = tileHits[0]?.object;
    if (tile === undefined) {
      return;
    }
    if (tile.userData.kind === "bench" && typeof tile.userData.benchSlot === "number") {
      this.handlers.onBenchSlot?.(tile.userData.benchSlot);
      return;
    }
    const hex = tile.userData.hex as AxialCoord | undefined;
    if (hex !== undefined) {
      this.handlers.onBoardHex?.(hex);
    }
  }
}

function axialToWorldSafe(hex: AxialCoord): { x: number; z: number } {
  return {
    x: Math.sqrt(3) * (hex.q + hex.r / 2),
    z: 1.5 * hex.r,
  };
}

function disposeMaterial(mesh: Mesh): void {
  const material = mesh.material;
  if (Array.isArray(material)) {
    for (const entry of material) {
      entry.dispose();
    }
    return;
  }
  material.dispose();
}
