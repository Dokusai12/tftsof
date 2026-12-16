import type { MatchHudModel } from "./match-models.js";

export function MatchHud(props: {
  readonly model: MatchHudModel;
  readonly onFight: () => void;
  readonly onSkipCombat: () => void;
  readonly fighting: boolean;
}) {
  const { model } = props;
  return (
    <header className="match-hud" data-testid="match-hud">
      <div>
        <p className="eyebrow">Cinderwell</p>
        <strong data-testid="stage-label">{model.stageLabel}</strong>
        <span className="phase" data-testid="phase-label">
          {" "}
          {model.phase}
        </span>
      </div>
      <div className="hud-stats">
        <span data-testid="player-health">Health {model.health}</span>
        <span data-testid="player-gold">Gold {model.gold}</span>
        <span data-testid="player-level">
          Level {model.level} · XP {model.experience}
        </span>
      </div>
      <div className="hud-actions">
        {props.fighting ? (
          <button type="button" data-testid="skip-combat" onClick={props.onSkipCombat}>
            Skip playback
          </button>
        ) : (
          <button
            type="button"
            className="primary"
            data-testid="fight-button"
            disabled={!model.canAct}
            onClick={props.onFight}
          >
            Fight
          </button>
        )}
      </div>
      {model.inspectingName !== null ? (
        <p className="inspect-note">Inspecting {model.inspectingName}. Commands still apply to your seat.</p>
      ) : null}
      {model.combatSummary !== null ? (
        <p className="combat-summary" data-testid="combat-summary">
          {model.combatSummary}
        </p>
      ) : null}
      {model.lastError !== null ? (
        <p className="error" data-testid="command-error">
          {model.lastError}
        </p>
      ) : null}
    </header>
  );
}
