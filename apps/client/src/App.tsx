import { useEffect, useMemo } from "react";
import { ARENA_ART_DISCLAIMER, detectWebGl2 } from "@cinderwell/rendering";
import {
  BenchBar,
  HexBoard,
  LobbyPanel,
  MatchHud,
  ShopBar,
  StandingsPanel,
} from "@cinderwell/ui";
import type { HexCellModel } from "@cinderwell/ui";

import { ArenaCanvas } from "./arena-canvas.js";
import { HUMAN_PLAYER_ID } from "./local-match/host.js";
import {
  buildArenaState,
  buildBench,
  buildHud,
  buildShop,
  buildStandings,
  useMatchStore,
  viewedPlayer,
} from "./match-store.js";
import { championName } from "./local-match/catalog.js";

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
  const viewed = viewedPlayer(match, inspectingId);
  const hexCells: HexCellModel[] = [];
  if (playback !== null) {
    for (let r = 0; r < 8; r += 1) {
      for (let q = 0; q < 7; q += 1) {
        const occupant = playback.units.find((unit) => unit.alive && unit.hex.q === q && unit.hex.r === r);
        hexCells.push({
          q,
          r,
          occupantName: occupant === undefined ? null : occupant.name,
          selected: false,
        });
      }
    }
  } else {
    for (let r = 0; r < 4; r += 1) {
      for (let q = 0; q < 7; q += 1) {
        const occupant = viewed.board.find((unit) => unit.hex !== null && unit.hex.q === q && unit.hex.r === r);
        hexCells.push({
          q,
          r,
          occupantName: occupant === undefined ? null : championName(occupant.championId),
          selected: occupant?.instanceId === selectedUnitId,
        });
      }
    }
  }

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
            <p>WebGL2 is required for the placeholder hex board.</p>
          )}
          <HexBoard
            cells={hexCells}
            disabled={fighting || inspectingId !== HUMAN_PLAYER_ID}
            onHex={useMatchStore.getState().clickHex}
          />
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
