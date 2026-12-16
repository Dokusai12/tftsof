import type { AxialCoord } from "@cinderwell/protocol";
import {
  AmbientLight,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

import { axialToWorld, benchHex, combatBoardHexes, hexKey, planningBoardHexes } from "../hex/layout.js";

export const ARENA_ART_DISCLAIMER =
  "Unfinished placeholder art. Hex tiles, lights, and unit markers are not production visuals.";

export interface ArenaUnitView {
  readonly instanceId: string;
  readonly hex: AxialCoord;
  readonly side: "ally" | "enemy" | "bench";
  readonly label: string;
  readonly healthRatio: number;
  readonly selected: boolean;
  readonly alive: boolean;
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

interface TileRecord {
  readonly mesh: Mesh;
  readonly hex: AxialCoord;
  readonly kind: "board" | "bench";
  readonly benchSlot: number | null;
}

export class ArenaView {
  private readonly renderer: WebGLRenderer;
  private readonly scene: Scene;
  private readonly camera: PerspectiveCamera;
  private readonly root: Group;
  private readonly raycaster = new Raycaster();
  private readonly pointer = new Vector2();
  private readonly tiles: TileRecord[] = [];
  private readonly unitMeshes = new Map<string, Mesh>();
  private state: ArenaViewState | null = null;
  private frame = 0;
  private disposed = false;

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
    this.scene.background = new Color("#1a120e");
    this.camera = new PerspectiveCamera(42, 1, 0.1, 80);
    this.root = new Group();
    this.scene.add(this.root);
    this.scene.add(new AmbientLight("#f0d2b0", 0.55));
    const sun = new DirectionalLight("#ffe1b8", 1.15);
    sun.position.set(6, 12, 4);
    sun.castShadow = true;
    this.scene.add(sun);
    const ground = new Mesh(
      new PlaneGeometry(28, 22),
      new MeshStandardMaterial({ color: "#241610", roughness: 0.95 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.08;
    ground.receiveShadow = true;
    this.scene.add(ground);
    this.canvas.addEventListener("pointerdown", this.onPointerDown);
    this.resize();
    this.loop();
  }

  setState(state: ArenaViewState): void {
    const boardChanged =
      this.state === null ||
      this.state.mode !== state.mode ||
      this.state.columns !== state.columns ||
      this.state.planningRows !== state.planningRows ||
      this.state.combatRows !== state.combatRows;
    this.state = state;
    if (boardChanged) {
      this.rebuildTiles(state);
    }
    this.syncTiles(state);
    this.syncUnits(state);
    this.frameCamera(state);
  }

  resize(): void {
    const width = Math.max(1, this.canvas.clientWidth);
    const height = Math.max(1, this.canvas.clientHeight);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    this.renderer.dispose();
  }

  private rebuildTiles(state: ArenaViewState): void {
    for (const tile of this.tiles) {
      this.root.remove(tile.mesh);
      tile.mesh.geometry.dispose();
      (tile.mesh.material as MeshStandardMaterial).dispose();
    }
    this.tiles.length = 0;
    const hexes =
      state.mode === "combat"
        ? combatBoardHexes(state.columns, state.combatRows)
        : planningBoardHexes(state.columns, state.planningRows);
    for (const hex of hexes) {
      this.tiles.push(this.createTile(hex, "board", null, state.mode === "combat" && hex.r >= state.planningRows));
    }
    if (state.mode === "planning") {
      for (let slot = 0; slot < state.benchSlots; slot += 1) {
        this.tiles.push(this.createTile(benchHex(slot), "bench", slot, false));
      }
    }
  }

  private createTile(
    hex: AxialCoord,
    kind: "board" | "bench",
    benchSlot: number | null,
    enemyHalf: boolean,
  ): TileRecord {
    const mesh = new Mesh(
      new CylinderGeometry(0.92, 0.92, 0.12, 6),
      new MeshStandardMaterial({
        color: kind === "bench" ? "#3a2a20" : enemyHalf ? "#3d241c" : "#4a3124",
        roughness: 0.7,
        metalness: 0.05,
      }),
    );
    const world = axialToWorld(hex);
    mesh.position.set(world.x, 0, world.z);
    mesh.receiveShadow = true;
    mesh.userData = { hex, kind, benchSlot };
    this.root.add(mesh);
    return { mesh, hex, kind, benchSlot };
  }

  private syncTiles(state: ArenaViewState): void {
    const selected = state.selectedHex === null ? null : hexKey(state.selectedHex);
    for (const tile of this.tiles) {
      const material = tile.mesh.material as MeshStandardMaterial;
      const isSelected = selected !== null && hexKey(tile.hex) === selected;
      if (isSelected) {
        material.color.set("#c9844a");
      } else if (tile.kind === "bench") {
        material.color.set("#3a2a20");
      } else if (state.mode === "combat" && tile.hex.r >= state.planningRows) {
        material.color.set("#3d241c");
      } else {
        material.color.set("#4a3124");
      }
    }
  }

  private syncUnits(state: ArenaViewState): void {
    const seen = new Set<string>();
    for (const unit of state.units) {
      seen.add(unit.instanceId);
      let mesh = this.unitMeshes.get(unit.instanceId);
      if (mesh === undefined) {
        mesh = new Mesh(
          new CylinderGeometry(0.38, 0.46, 0.7, 8),
          new MeshStandardMaterial({ color: "#d7c2a8", roughness: 0.45 }),
        );
        mesh.castShadow = true;
        mesh.userData = { instanceId: unit.instanceId };
        this.unitMeshes.set(unit.instanceId, mesh);
        this.root.add(mesh);
      }
      const world = axialToWorld(unit.hex);
      mesh.position.set(world.x, unit.alive ? 0.46 : 0.12, world.z);
      mesh.scale.setScalar(unit.alive ? 1 : 0.45);
      const material = mesh.material as MeshStandardMaterial;
      if (!unit.alive) {
        material.color.set("#5a463c");
      } else if (unit.selected) {
        material.color.set("#f0c27a");
      } else if (unit.side === "enemy") {
        material.color.set("#a24b3a");
      } else if (unit.side === "bench") {
        material.color.set("#8aa37a");
      } else {
        material.color.set("#d7c2a8");
      }
      material.emissive.set(unit.healthRatio < 0.35 && unit.alive ? "#5a1d12" : "#000000");
    }
    for (const [id, mesh] of this.unitMeshes) {
      if (!seen.has(id)) {
        this.root.remove(mesh);
        mesh.geometry.dispose();
        (mesh.material as MeshStandardMaterial).dispose();
        this.unitMeshes.delete(id);
      }
    }
  }

  private frameCamera(state: ArenaViewState): void {
    const focus =
      state.mode === "combat"
        ? axialToWorld({ q: 3, r: (state.combatRows - 1) / 2 })
        : axialToWorld({ q: 3, r: 1 });
    this.camera.position.set(focus.x + 0.2, state.mode === "combat" ? 12 : 9.5, focus.z + 8.6);
    this.camera.lookAt(new Vector3(focus.x, 0, focus.z));
  }

  private loop = (): void => {
    if (this.disposed) {
      return;
    }
    this.frame = requestAnimationFrame(this.loop);
    this.renderer.render(this.scene, this.camera);
  };

  private onPointerDown = (event: PointerEvent): void => {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const unitHits = this.raycaster.intersectObjects([...this.unitMeshes.values()], false);
    const unitHit = unitHits[0]?.object;
    if (unitHit !== undefined && typeof unitHit.userData.instanceId === "string") {
      this.handlers.onUnit?.(unitHit.userData.instanceId);
      return;
    }
    const tileHits = this.raycaster.intersectObjects(
      this.tiles.map((tile) => tile.mesh),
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
  };
}
