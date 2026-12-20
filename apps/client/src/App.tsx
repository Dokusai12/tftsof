import { useEffect, useMemo } from "react";
import { ARENA_ART_DISCLAIMER, detectWebGl2 } from "@cinderwell/rendering";
import {
  BenchBar,
  LobbyPanel,
  MatchHud,
  ShopBar,
  StandingsPanel,
} from "@cinderwell/ui";

import { ArenaCanvas } from "./arena-canvas.js";
import { HUMAN_PLAYER_ID } from "./local-match/host.js";
import {
  buildArenaState,
  buildBench,
  buildHud,
  buildShop,
  buildStandings,
  useMatchStore,
} from "./match-store.js";

const webgl = detectWebGl2();

export function App() {
  const match = useMatchStore((state) => state.match);
  const playback = useMatchStore((state) => state.playback);
  const inspectingId = useMatchStore((state) => state.inspectingId);
  const selectedUnitId = useMatchStore((state) => state.selectedUnitId);
  const lastError = useMatchStore((state) => state.lastError);
  const combatSummary = useMatchStore((state) => state.combatSummary);
  const startMatch = useMatchStore((state) => state.startMatch);
  const tickPlayback = useMatchStore((state) => state.tickPlayback);
  const skipCombat = useMatchStore((state) => state.skipCombat);

  const fighting = playback !== null;

  useEffect(() => {
    if (!fighting) {
      return;
    }
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      tickPlayback(now - last);
      last = now;
      if (useMatchStore.getState().playback === null) {
        return;
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [fighting, tickPlayback]);

  const arenaState = useMemo(() => {
    if (match === null) {
      return null;
    }
    return buildArenaState(match, inspectingId, selectedUnitId, playback);
  }, [match, inspectingId, selectedUnitId, playback]);

  if (match === null || arenaState === null) {
    return (
      <LobbyPanel
        webglLabel={webgl.webgl2 ? "Available" : (webgl.reason ?? "Unavailable")}
        onStart={startMatch}
      />
    );
  }

  const hud = buildHud(match, lastError, combatSummary, inspectingId, fighting);

  return (
    <div className="match-shell">
      <MatchHud model={hud} fighting={fighting} onFight={useMatchStore.getState().fight} onSkipCombat={skipCombat} />
      <div className="match-body">
        <StandingsPanel standings={buildStandings(match, inspectingId)} onInspect={useMatchStore.getState().inspect} />
        <section className="arena-panel">
          <p className="disclaimer" data-testid="art-disclaimer">
            {ARENA_ART_DISCLAIMER}
          </p>
          {webgl.webgl2 ? (
            <ArenaCanvas
              state={arenaState}
              onBoardHex={useMatchStore.getState().clickHex}
              onBenchSlot={useMatchStore.getState().clickBench}
              onUnit={useMatchStore.getState().selectUnit}
            />
          ) : (
            <p>WebGL2 is required for the arena presentation.</p>
          )}
          <BenchBar
            slots={buildBench(match, selectedUnitId)}
            disabled={fighting || inspectingId !== HUMAN_PLAYER_ID}
            onSelect={useMatchStore.getState().clickBench}
          />
        </section>
      </div>
      <ShopBar
        hud={hud}
        slots={buildShop(match)}
        sellEnabled={!fighting && selectedUnitId !== null}
        onBuy={useMatchStore.getState().buy}
        onRefresh={useMatchStore.getState().refresh}
        onLock={useMatchStore.getState().toggleLock}
        onBuyXp={useMatchStore.getState().buyXp}
        onSell={useMatchStore.getState().sellSelected}
      />
      {match.phase === "final_results" ? (
        <p className="final-results" data-testid="final-results">
          Match over. Winner: {match.winnerId ?? "none"}.
        </p>
      ) : null}
    </div>
  );
}
