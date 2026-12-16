import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

const repoRoot = resolve(import.meta.dirname, "..");

describe("workspace typecheck", () => {
  it("typechecks the pnpm workspace project graph", () => {
    const result = spawnSync("pnpm", ["typecheck"], {
      cwd: repoRoot,
      encoding: "utf8",
      env: process.env,
    });

    expect(result.status, `${result.stdout}\n${result.stderr}`).toBe(0);
  }, 30_000);
});
