import { GAME_TAGLINE, GAME_TITLE } from "./branding.js";

export function LobbyPanel(props: {
  readonly webglLabel: string;
  readonly onStart: () => void;
}) {
  return (
    <main className="lobby">
      <p className="eyebrow">Wave 1 local match slice</p>
      <h1>{GAME_TITLE}</h1>
      <p className="tagline">{GAME_TAGLINE}</p>
      <p>
        Start a local eight-player match driven by the real engine. You play one seat. Seven
        opponents use packages/ai strategic command play. This is not the finished game.
      </p>
      <p className="disclaimer">
        Board markers, lighting, and champion tokens are unfinished placeholder art, not production
        visuals. The live match loads the original Cinderwell roster pack when that pack validates.
      </p>
      <button type="button" className="primary" data-testid="start-match" onClick={props.onStart}>
        Start local match
      </button>
      <dl>
        <div>
          <dt>WebGL2</dt>
          <dd>{props.webglLabel}</dd>
        </div>
      </dl>
    </main>
  );
}
