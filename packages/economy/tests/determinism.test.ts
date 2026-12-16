import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { createSeededRng, createSharedPool, rollShop } from "../src/index.js";
import { TEST_ROSTER, makePlayer } from "./fixtures.js";

describe("seeded economy rng", () => {
  it("repeats the same shop for the same seed and pool", () => {
    const pool = createSharedPool(TEST_ROSTER);
    const player = makePlayer("seeded", { gold: 10, level: 6 });
    const first = rollShop({ player, pool, champions: TEST_ROSTER, seed: "same-seed" });
    const second = rollShop({ player, pool, champions: TEST_ROSTER, seed: "same-seed" });
    expect(first.ok && second.ok).toBe(true);
    if (!first.ok || !second.ok) {
      return;
    }
    expect(first.value.player.shop.offers).toEqual(second.value.player.shop.offers);
    expect(first.value.pool).toEqual(second.value.pool);
  });

  it("does not call Math.random in economy sources", () => {
    const root = resolve(import.meta.dirname, "../src");
    const files: string[] = [];
    const walk = (directory: string): void => {
      for (const entry of readdirSync(directory, { withFileTypes: true })) {
        const path = resolve(directory, entry.name);
        if (entry.isDirectory()) {
          walk(path);
        } else if (entry.name.endsWith(".ts")) {
          files.push(path);
        }
      }
    };
    walk(root);
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const source = readFileSync(file, "utf8")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\/\/.*$/gm, "");
      expect(source).not.toMatch(/Math\.random\s*\(/);
    }
  });

  it("produces a deterministic uint32 stream", () => {
    const left = createSeededRng("stream");
    const right = createSeededRng("stream");
    expect([left.nextUint32(), left.nextUint32()]).toEqual([right.nextUint32(), right.nextUint32()]);
  });
});
