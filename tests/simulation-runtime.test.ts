import { createSeededRng } from "@cinderwell/engine";
import { sampleRngSequence } from "@cinderwell/testing";
import { describe, expect, it } from "vitest";

describe("headless simulation contracts", () => {
  it("imports the engine in Node without a browser window", async () => {
    expect((globalThis as { window?: unknown }).window).toBeUndefined();
    const engine = await import("@cinderwell/engine");
    expect(engine.createSeededRng("wave0").nextUint32()).toBeTypeOf("number");
  });

  it("produces a deterministic seeded sequence", () => {
    expect(sampleRngSequence("cinderwell", 5)).toEqual(sampleRngSequence("cinderwell", 5));
    expect(createSeededRng("a").nextUint32()).not.toBe(createSeededRng("b").nextUint32());
  });
});
