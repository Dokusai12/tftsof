import { useEffect, useMemo, useRef, useState } from "react";
import {
  ARENA_ART_DISCLAIMER,
  ArenaView,
  PRESENTATION_DEMO_DISCLAIMER,
  createCombatPresentationSnapshot,
  createLineupPresentationSnapshot,
  createPlanningPresentationSnapshot,
  detectWebGl2,
  type ArenaViewState,
} from "@cinderwell/rendering";

type DemoMode = "planning" | "combat" | "lineup";

const webgl = detectWebGl2();

function readDemoMode(): DemoMode {
  const value = new URLSearchParams(window.location.search).get("view");
  if (value === "combat" || value === "lineup" || value === "planning") {
    return value;
  }
  return "planning";
}

function snapshotFor(mode: DemoMode): ArenaViewState {
  if (mode === "combat") {
    return createCombatPresentationSnapshot();
  }
  if (mode === "lineup") {
    return createLineupPresentationSnapshot();
  }
  return createPlanningPresentationSnapshot();
}

export function ArenaDemo() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewRef = useRef<ArenaView | null>(null);
  const initialMode = readDemoMode();
  const [mode, setMode] = useState<DemoMode>(initialMode);
  const state = useMemo(() => snapshotFor(mode), [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null || !webgl.webgl2) {
      return;
    }
    const view = new ArenaView(canvas);
    viewRef.current = view;
    const observer = new ResizeObserver(() => view.resize());
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      view.dispose();
      viewRef.current = null;
    };
  }, []);

  useEffect(() => {
    viewRef.current?.setState(state);
  }, [state]);

  return (
    <main className="arena-demo">
      <header className="arena-demo-bar">
        <div>
          <p className="eyebrow">Cinderwell presentation demo</p>
          <h1>Kiln-well arena</h1>
        </div>
        <div className="arena-demo-actions">
          <button type="button" className={mode === "planning" ? "primary" : undefined} onClick={() => setMode("planning")}>
            Planning
          </button>
          <button type="button" className={mode === "combat" ? "primary" : undefined} onClick={() => setMode("combat")}>
            Combat
          </button>
          <button type="button" className={mode === "lineup" ? "primary" : undefined} onClick={() => setMode("lineup")}>
            Silhouette lineup
          </button>
        </div>
      </header>
      <p className="disclaimer" data-testid="art-disclaimer">
        {ARENA_ART_DISCLAIMER} {PRESENTATION_DEMO_DISCLAIMER}
      </p>
      {webgl.webgl2 ? (
        <canvas ref={canvasRef} className="arena-demo-canvas" data-testid="arena-demo-canvas" />
      ) : (
        <p>WebGL2 is required for the arena presentation.</p>
      )}
    </main>
  );
}
