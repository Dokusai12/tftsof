import { useEffect, useMemo, useRef, useState } from "react";
import {
  ARENA_ART_DISCLAIMER,
  ArenaView,
  PRESENTATION_DEMO_DISCLAIMER,
  createCombatPresentationSnapshot,
  createCostBandLineupSnapshot,
  createPlanningPresentationSnapshot,
  detectWebGl2,
  type ArenaViewState,
} from "@cinderwell/rendering";

type DemoMode = "planning" | "combat" | "lineup" | "cost1" | "cost2" | "cost3" | "cost4" | "cost5" | "cost7";

const webgl = detectWebGl2();

function readDemoMode(): DemoMode {
  const value = new URLSearchParams(window.location.search).get("view");
  if (
    value === "combat" ||
    value === "lineup" ||
    value === "planning" ||
    value === "cost1" ||
    value === "cost2" ||
    value === "cost3" ||
    value === "cost4" ||
    value === "cost5" ||
    value === "cost7"
  ) {
    return value;
  }
  return "planning";
}

function snapshotFor(mode: DemoMode): ArenaViewState {
  if (mode === "combat") {
    return createCombatPresentationSnapshot();
  }
  if (mode === "lineup" || mode === "cost1") {
    return createCostBandLineupSnapshot(1);
  }
  if (mode === "cost2") {
    return createCostBandLineupSnapshot(2);
  }
  if (mode === "cost3") {
    return createCostBandLineupSnapshot(3);
  }
  if (mode === "cost4") {
    return createCostBandLineupSnapshot(4);
  }
  if (mode === "cost5") {
    return createCostBandLineupSnapshot(5);
  }
  if (mode === "cost7") {
    return createCostBandLineupSnapshot(7);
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
          <button type="button" className={mode === "lineup" || mode === "cost1" ? "primary" : undefined} onClick={() => setMode("cost1")}>
            1-cost
          </button>
          <button type="button" className={mode === "cost2" ? "primary" : undefined} onClick={() => setMode("cost2")}>
            2-cost
          </button>
          <button type="button" className={mode === "cost3" ? "primary" : undefined} onClick={() => setMode("cost3")}>
            3-cost
          </button>
          <button type="button" className={mode === "cost4" ? "primary" : undefined} onClick={() => setMode("cost4")}>
            4-cost
          </button>
          <button type="button" className={mode === "cost5" ? "primary" : undefined} onClick={() => setMode("cost5")}>
            5-cost
          </button>
          <button type="button" className={mode === "cost7" ? "primary" : undefined} onClick={() => setMode("cost7")}>
            7-cost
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
