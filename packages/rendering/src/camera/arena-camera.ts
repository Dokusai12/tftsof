import { PerspectiveCamera, Vector3 } from "three";

import { boardCentroid } from "../hex/layout.js";

export const CAMERA_FOV = 38;
export const CAMERA_MIN_DISTANCE = 9;
export const CAMERA_MAX_DISTANCE = 22;
export const CAMERA_DEFAULT_PITCH = 0.68;

export interface ArenaCameraFrame {
  readonly mode: "planning" | "combat";
  readonly columns: number;
  readonly planningRows: number;
  readonly combatRows: number;
}

export class ArenaCamera {
  readonly camera: PerspectiveCamera;
  private distance = 13.4;
  private yaw = 0.08;
  private readonly pitch = CAMERA_DEFAULT_PITCH;
  private readonly focus = new Vector3();
  private dragging = false;
  private lastX = 0;

  constructor(aspect: number) {
    this.camera = new PerspectiveCamera(CAMERA_FOV, aspect, 0.1, 90);
  }

  frame(state: ArenaCameraFrame): void {
    const rows = state.mode === "combat" ? state.combatRows : state.planningRows;
    const centroid = boardCentroid(state.columns, rows);
    const benchBias = state.mode === "planning" ? -1.55 : 0.2;
    this.focus.set(centroid.x, 0.35, centroid.z + benchBias);
    this.distance = state.mode === "combat" ? 17.4 : 16.2;
    this.apply();
  }

  setAspect(aspect: number): void {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  zoomBy(delta: number): void {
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
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
