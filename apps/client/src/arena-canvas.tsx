import { useEffect, useRef } from "react";
import { ArenaView, type ArenaViewState } from "@cinderwell/rendering";
import type { AxialCoord } from "@cinderwell/protocol";

export function ArenaCanvas(props: {
  readonly state: ArenaViewState;
  readonly onBoardHex: (hex: AxialCoord) => void;
  readonly onBenchSlot: (slot: number) => void;
  readonly onUnit: (instanceId: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewRef = useRef<ArenaView | null>(null);
  const handlersRef = useRef(props);
  handlersRef.current = props;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) {
      return;
    }
    const view = new ArenaView(canvas, {
      onBoardHex: (hex) => handlersRef.current.onBoardHex(hex),
      onBenchSlot: (slot) => handlersRef.current.onBenchSlot(slot),
      onUnit: (instanceId) => handlersRef.current.onUnit(instanceId),
    });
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
    viewRef.current?.setState(props.state);
  }, [props.state]);

  return <canvas ref={canvasRef} className="arena-canvas" data-testid="arena-canvas" />;
}
