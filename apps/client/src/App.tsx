import { PROTOCOL_VERSION } from "@cinderwell/protocol";
import { detectWebGl2 } from "@cinderwell/rendering";
import { createFoundationBanner } from "@cinderwell/ui";

const banner = createFoundationBanner();
const webgl = detectWebGl2();

export function App() {
  return (
    <main className="shell">
      <p className="eyebrow">{banner.wave} foundation</p>
      <h1>{banner.title}</h1>
      <p className="tagline">An original competitive auto-battler</p>
      <p>{banner.summary}</p>
      <dl>
        <div>
          <dt>Playable</dt>
          <dd>No</dd>
        </div>
        <div>
          <dt>Protocol</dt>
          <dd>{PROTOCOL_VERSION}</dd>
        </div>
        <div>
          <dt>WebGL2</dt>
          <dd>{webgl.webgl2 ? "Available" : (webgl.reason ?? "Unavailable")}</dd>
        </div>
      </dl>
    </main>
  );
}
