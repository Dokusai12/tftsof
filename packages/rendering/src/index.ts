export interface RendererCapabilities {
  readonly webgl2: boolean;
  readonly reason: string | null;
}

export function detectWebGl2(canvas?: HTMLCanvasElement): RendererCapabilities {
  if (typeof document === "undefined") {
    return { webgl2: false, reason: "No document is available in this runtime." };
  }
  const target = canvas ?? document.createElement("canvas");
  const context = target.getContext("webgl2");
  if (context === null) {
    return { webgl2: false, reason: "WebGL2 is unavailable; compatibility handling is required." };
  }
  return { webgl2: true, reason: null };
}

export const RENDERING_PACKAGE_STATUS = "stub" as const;
