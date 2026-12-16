import type { StandingModel } from "./match-models.js";

export function StandingsPanel(props: {
  readonly standings: readonly StandingModel[];
  readonly onInspect: (playerId: string) => void;
}) {
  return (
    <aside className="standings" data-testid="standings">
      <p className="eyebrow">Standings</p>
      <p className="disclaimer">
        Seven opponents use simple legal command play for this slice only. They are not the finished
        strategic AI.
      </p>
      <ul>
        {props.standings.map((player) => (
          <li key={player.playerId}>
            <button
              type="button"
              className={player.inspecting ? "standing inspecting" : "standing"}
              data-testid={`standing-${player.playerId}`}
              onClick={() => props.onInspect(player.playerId)}
            >
              <span>
                {player.displayName}
                {player.isHuman ? " (you)" : ""}
              </span>
              <span data-testid={`standing-health-${player.playerId}`}>{player.health} HP</span>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
