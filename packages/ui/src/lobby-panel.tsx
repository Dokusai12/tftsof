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
        opponents use simple legal command play for this slice only — they are not the finished
        strategic AI.
      </p>
      <p className="disclaimer">
        Board markers, lighting, and champion tokens are unfinished placeholder art, not production
        visuals. The roster is an internal slice fixture, not the release content pack.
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
