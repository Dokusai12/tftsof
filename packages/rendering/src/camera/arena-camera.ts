import { PerspectiveCamera, Vector3 } from "three";

import { axialToWorld, benchHex, boardCentroid } from "../hex/layout.js";

export const CAMERA_FOV = 38;
export const CAMERA_MIN_DISTANCE = 8.4;
export const CAMERA_MAX_DISTANCE = 22;
export const CAMERA_DEFAULT_PITCH = 0.56;

export interface ArenaCameraFrame {
  readonly mode: "planning" | "combat";
  readonly columns: number;
  readonly planningRows: number;
  readonly combatRows: number;
  readonly cameraPreset?: "board" | "lineup";
}

export class ArenaCamera {
  readonly camera: PerspectiveCamera;
  private distance = 13.4;
  private yaw = 0;
  private readonly pitch = CAMERA_DEFAULT_PITCH;
  private readonly focus = new Vector3();
  private dragging = false;
  private lastX = 0;
  private lastFrame: ArenaCameraFrame | null = null;
  private userZoomed = false;

  constructor(aspect: number) {
    this.camera = new PerspectiveCamera(CAMERA_FOV, aspect, 0.1, 90);
  }

  frame(state: ArenaCameraFrame): void {
    this.lastFrame = state;
    const rows = state.mode === "combat" ? state.combatRows : state.planningRows;
    const centroid = boardCentroid(state.columns, rows);
    if (state.cameraPreset === "lineup") {
      const lineup = boardCentroid(state.columns, 3);
      this.focus.set(lineup.x, 0.7, axialLineupZ());
      if (!this.userZoomed) {
        this.distance = 10.2;
      }
      this.apply();
      return;
    }
    if (state.mode === "planning") {
      const board = boardCentroid(state.columns, state.planningRows);
      const benchA = axialToWorld(benchHex(0));
      const benchB = axialToWorld(benchHex(8));
      this.focus.set((board.x + (benchA.x + benchB.x) / 2) / 2, 0.55, (board.z + benchA.z) / 2);
    } else {
      this.focus.set(centroid.x, 0.55, centroid.z + 0.2);
    }
    if (!this.userZoomed) {
      this.distance = this.fitDistance(state);
    }
    this.apply();
  }

  setAspect(aspect: number): void {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    if (this.lastFrame !== null) {
      this.frame(this.lastFrame);
    } else {
      this.apply();
    }
  }

  zoomBy(delta: number): void {
    this.userZoomed = true;
    this.distance = clamp(this.distance + delta, CAMERA_MIN_DISTANCE, CAMERA_MAX_DISTANCE);
    this.apply();
  }

  beginDrag(clientX: number): void {
    this.dragging = true;
    this.lastX = clientX;
  }

  dragTo(clientX: number): void {
    if (!this.dragging) {
      return;
    }
    const dx = clientX - this.lastX;
    this.lastX = clientX;
    this.yaw = clamp(this.yaw + dx * 0.0045, -0.42, 0.42);
    this.apply();
  }

  endDrag(): void {
    this.dragging = false;
  }

  get isDragging(): boolean {
    return this.dragging;
  }

  apply(): void {
    const height = Math.sin(this.pitch) * this.distance;
    const planar = Math.cos(this.pitch) * this.distance;
    // Sit on the player's side so the bench reads in the foreground.
    this.camera.position.set(
      this.focus.x + Math.sin(this.yaw) * planar,
      height,
      this.focus.z - Math.cos(this.yaw) * planar,
    );
    this.camera.lookAt(this.focus);
  }

  private fitDistance(state: ArenaCameraFrame): number {
    const aspect = Math.max(0.6, this.camera.aspect || 1.6);
    const vFov = (CAMERA_FOV * Math.PI) / 180;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    const width = state.mode === "planning" ? 16.2 : 12.8;
    const depth = state.mode === "planning" ? 10.8 : 12.4;
    const byWidth = width / 2 / Math.tan(hFov / 2);
    const byDepth = depth / 2 / Math.tan(vFov / 2);
    const fitted = Math.max(byWidth, byDepth) * (aspect > 2.2 ? 0.98 : 1.04);
    return clamp(fitted, CAMERA_MIN_DISTANCE, CAMERA_MAX_DISTANCE);
  }
}

function axialLineupZ(): number {
  return 1.5 * 2;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
