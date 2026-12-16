import { readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { createMatch } from "../src/match/create.js";
import { createSeededRng, restoreSeededRng } from "../src/random/rng.js";

const engineSrc = resolve(dirname(fileURLToPath(import.meta.url)), "../src");

function collectTsFiles(directory: string): string[] {
  const entries = readdirSync(directory, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectTsFiles(path));
    } else if (entry.name.endsWith(".ts")) {
      files.push(path);
    }
  }
  return files;
}

describe("engine runtime constraints", () => {
  it("creates a serializable eight-player match state", () => {
    const state = createMatch({
      seed: "create-match",
      contentPackId: "cinderwell-core-stub",
    });
    expect(state.players).toHaveLength(8);
    expect(state.phase).toBe("lobby");
  });

  it("restores a seeded RNG from saved state", () => {
    const rng = createSeededRng("rng-save");
    rng.nextUint32();
    rng.nextUint32();
    const restored = restoreSeededRng("rng-save", rng.getState());
    expect(restored.nextUint32()).toBe(rng.nextUint32());
  });

  it("does not call Math.random in authoritative engine source", () => {
    for (const file of collectTsFiles(engineSrc)) {
      const source = readFileSync(file, "utf8");
      expect(/Math\.random\s*\(/.test(source), file).toBe(false);
    }
  });
});
