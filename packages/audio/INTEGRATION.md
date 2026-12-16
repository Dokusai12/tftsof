# Client integration (not wired)

`@cinderwell/audio` exports a small controller the client can call later. This package does not edit `apps/client`.

```ts
import { createAudioController } from "@cinderwell/audio";

const audio = createAudioController({
  volumes: { music: 0.7, ambience: 0.5, interface: 0.8, combat: 0.9 },
  maxCombatSounds: 8,
});

await audio.unlock(); // first user gesture
audio.startLoop("music_loop");
audio.startLoop("ambience_loop");
audio.play("shop_refresh");
audio.play("buy");
audio.play("sell");
audio.play("combat_start");
audio.play("attack");
audio.play("ability");
audio.play("hit");
audio.play("victory");
audio.play("defeat");
audio.setVolume("combat", 0.4);
```

Still unwired in the client:

- No `unlock()` on pointer or keyboard
- No mapping from match, shop, or combat events to cues
- No music or ambience start/stop on phase changes
- No settings UI or persisted volumes for the four buses
- No use of the combat overlap cap during fights
- Volume values are not yet stored in IndexedDB
